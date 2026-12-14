package com.tams.chord.data.listentogether

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/**
 * What counts as an invite. Anything that is not the public URL shape must be refused outright
 * rather than half-parsed: a join is an action taken on someone else's behalf.
 */
class JamInviteTest {
    private val origin = "https://party.example.test"

    private fun parse(value: String?) = JamInvite.parse(value, origin)

    @Test
    fun `it reads the code out of an invite url`() {
        assertEquals("ABC123", parse("${origin}/invite/ABC123"))
    }

    @Test
    fun `a code is normalised to upper case`() {
        assertEquals("ABC123", parse("${origin}/invite/abc123"))
    }

    @Test
    fun `the scheme and host may be in any case`() {
        // QR codes often carry URLs upper-cased; this used to fall through and
        // the desktop field kept the first six letters, "HTTPSB".
        assertEquals("ABC123", parse("HTTPS://PARTY.EXAMPLE.TEST/INVITE/ABC123"))
        assertEquals("ABC123", parse("Https://Party.example.test/invite/abc123"))
    }

    @Test
    fun `query and fragment are ignored`() {
        assertEquals("ABC123", parse("${origin}/invite/ABC123?utm=x"))
        assertEquals("ABC123", parse("${origin}/invite/ABC123#top"))
    }

    @Test
    fun `another host is not an invite even with the same path`() {
        assertNull(parse("https://example.com/invite/ABC123"))
    }

    @Test
    fun `plain http is refused`() {
        assertNull(parse("http://party.example.test/invite/ABC123"))
    }

    @Test
    fun `a wrong-length code is refused`() {
        assertNull(parse("${origin}/invite/ABC12"))
        assertNull(parse("${origin}/invite/ABC1234"))
    }

    @Test
    fun `rubbish is refused rather than guessed at`() {
        assertNull(parse(null))
        assertNull(parse(""))
        assertNull(parse("ABC123"))
        assertNull(parse("$origin/invite/ＡBC123"))
        assertNull(JamInvite.parse("/invite/ABC123", ""))
    }

    @Test
    fun `a built url round-trips`() {
        assertEquals("ZZ99QQ", parse(JamInvite.url("zz99qq", origin)))
    }
}
