package com.tams.chord.connect

import com.tams.chord.data.model.Song
import java.math.BigInteger
import java.security.KeyFactory
import java.security.KeyPair
import java.security.interfaces.ECPublicKey
import java.security.spec.ECPrivateKeySpec
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The phone's half of TamsChord Connect's crypto against the vector the
 * desktop's crypto.ts produces (web/desktop/src/connect/crypto.test.ts holds
 * the same numbers). A difference here is a phone and a PC that can never
 * pair, so both tests change together or not at all.
 */
class ConnectCryptoTest {

    private fun hex(s: String) = s.chunked(2).map { it.toInt(16).toByte() }.toByteArray()

    private val clientPriv = hex("11".repeat(32))
    private val clientPub = hex(
        "040217e617f0b6443928278f96999e69a23a4f2c152bdf6d6cdf66e5b80282d4ed" +
            "194a7debcb97712d2dda3ca85aa8765a56f45fc758599652f2897c65306e5794",
    )
    private val serverPub = hex(
        "04d65a93977caa3d1b081852ff57a79e465f1660577304baead505dd3a48589cf3" +
            "50185e895372df6221ea3a137557e473fddb6755f05bd507c3c533fce9c91285",
    )
    private val clientNonce = hex("000102030405060708090a0b0c0d0e0f")
    private val serverNonce = hex("101112131415161718191a1b1c1d1e1f")

    @Test
    fun matchesTheDesktopVector() {
        val template = ConnectCrypto.generateKeyPair().public as ECPublicKey
        val clientPublic = ConnectCrypto.decodePublic(clientPub, template)
        assertArrayEquals(clientPub, ConnectCrypto.encodePublic(clientPublic))
        val clientPrivate = KeyFactory.getInstance("EC")
            .generatePrivate(ECPrivateKeySpec(BigInteger(1, clientPriv), template.params))
        val shared = ConnectCrypto.agree(KeyPair(clientPublic, clientPrivate), ConnectCrypto.decodePublic(serverPub, template))
        assertArrayEquals(hex("ccfc261f58193c98ca4ad4a53bbac6f0ee29bc4d48438090446908622ca79af6"), shared)

        val transcript = ConnectCrypto.transcript("pc-1", "phone-1", clientNonce, serverNonce, clientPub, serverPub)
        assertArrayEquals(hex("3f64d8dc3c1948510d58999cc7fb0c70012aca40068608aa7c11c1e11f7b2559"), transcript)
        assertEquals("210836", ConnectCrypto.pairingCode(shared, transcript))

        val key = ConnectCrypto.pairingKey(shared, transcript)
        assertArrayEquals(hex("beefa4a55d344f7304e9f19a389ce5b225c054b1c718bf7c478bdb0a25b21b33"), key)

        val (c2s, s2c) = ConnectCrypto.sessionKeys(key, clientNonce, serverNonce)
        assertArrayEquals(hex("2a5f0a2db8b82d99a16f59054c160afda48d827a05cd3a00fa193de5e430a736"), c2s)
        assertArrayEquals(hex("26df269c6d69bf0dfe22aee8ec7fc29a25b14800acc40284ecb2d9d440d4c9aa"), s2c)

        // The desktop's first sealed frame, opened by the phone's side of the channel.
        val frame = hex("0000000000000001e9546bbbb5b5aeba42300b4b5cda1f1a3f11484bdcc9c65911bbbc3383")
        val phone = ConnectCrypto.Channel(sendKey = s2c, receiveKey = c2s)
        assertEquals("{\"t\":\"ready\"}", phone.open(frame)?.decodeToString())
        // And never twice.
        assertNull(phone.open(frame))

        val desktop = ConnectCrypto.Channel(sendKey = c2s, receiveKey = s2c)
        assertArrayEquals(frame, desktop.seal("{\"t\":\"ready\"}".toByteArray()))
    }

    @Test
    fun forgedFramesAreRefused() {
        val key = ByteArray(32) { 7 }
        val (c2s, s2c) = ConnectCrypto.sessionKeys(key, clientNonce, serverNonce)
        val sealed = ConnectCrypto.Channel(c2s, s2c).seal("hello".toByteArray())
        sealed[sealed.size - 1] = (sealed.last() + 1).toByte()
        assertNull(ConnectCrypto.Channel(s2c, c2s).open(sealed))
    }

    @Test
    fun durationsRoundTrip() {
        assertEquals(225_000L, parseDurationMs("3:45"))
        assertEquals(3_723_000L, parseDurationMs("1:02:03"))
        assertEquals("3:45", formatDuration(225_000L))
        assertEquals("1:02:03", formatDuration(3_723_000L))
    }

    @Test
    fun `a mixed queue keeps both copies of a song without exposing local paths`() {
        val copy = Song("ab_123-XYZ9", "Song", "Singer", "file:///private/cover.png")
        val local = copy.copy(videoId = "file:///private/song.mp3", title = "Private file")
        val list = listOf(local, copy, local, copy)
        assertEquals(listOf(1, 3), portableIndices(0..3) { list[it].videoId })
        assertEquals(listOf(3), portableIndices(2..3) { list[it].videoId })
        assertTrue(validWindow(listOf(copy.toConnect(), copy.toConnect()), 1))
        assertFalse(validWindow(listOf(local.toConnect()), 0))
        assertFalse(validWindow(listOf(copy.toConnect()), 1))
        assertFalse(validWindow(List(172) { copy.toConnect() }, 0))
        assertNull(copy.toConnect().thumbnail)
        assertNull(copy.toConnect().copy(thumbnail = "file:///private/file").toSong().thumbnailUrl)
    }

    @Test
    fun portableTracksExcludeLocalFilesAndProviderKeys() {
        assertTrue(isPortable("ab_123-XYZ9"))
        for (id in listOf("", "webdav:track", "file:///music.mp3", "src:provider::id", "https://example.org", "abcdefghijkl")) {
            assertFalse(isPortable(id))
        }
    }
}
