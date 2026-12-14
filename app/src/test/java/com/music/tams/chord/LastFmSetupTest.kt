package com.tams.chord

import com.tams.chord.data.scrobbling.LastFM
import org.junit.Assert.assertThrows
import org.junit.Test

class LastFmSetupTest {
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
