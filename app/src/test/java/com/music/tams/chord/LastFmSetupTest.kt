package com.tams.chord

import com.tams.chord.data.scrobbling.LastFM
import org.junit.Assert.assertThrows
import org.junit.Test

class LastFmSetupTest {
    @Test fun `trying replacement keys does not change the current session`() {
        val before = LastFM.currentConfig()
        try {
            LastFM.initialize("a".repeat(32), "b".repeat(32))
            org.junit.Assert.assertTrue(before === LastFM.currentConfig())
        } finally {
            LastFM.configure(before.endpoint, before.apiKey, before.secret, before.sessionKey)
        }
    }

    @Test fun `a pair of hexadecimal application keys is accepted`() {
        org.junit.Assert.assertTrue(LastFM.validKeys("0123456789abcdef".repeat(2), "B".repeat(32)))
    }

    @Test fun `invalid or incomplete setup cannot start sign-in`() {
        val valid = "a".repeat(32)
        for (invalid in listOf("", "a b", "x".repeat(32), valid + "&other=value")) {
            assertThrows(IllegalArgumentException::class.java) { LastFM.initialize(invalid, valid) }
            assertThrows(IllegalArgumentException::class.java) { LastFM.initialize(valid, invalid) }
        }
    }
}
