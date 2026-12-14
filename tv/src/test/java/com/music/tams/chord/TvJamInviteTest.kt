package com.tams.chord

import com.tams.chord.data.listentogether.JamInviteLink
import com.tams.chord.data.listentogether.ListenTogether
import org.junit.Assert.assertEquals
import org.junit.Test

class TvJamInviteTest {
    @Test fun `TV keeps the origin and code selected by a web link or a custom invitation`() {
        val origin = "https://party.example.org"
        val custom = "https://other.example.org/live"
        for ((url, expected) in listOf(
            "$origin/invite/abc123" to origin,
            JamInviteLink.schemeUrl("abc123", custom) to custom,
        )) {
            val invite = requireNotNull(JamInviteLink.parseInvite(url, origin))
            assertEquals("ABC123", invite.code)
            assertEquals(expected, ListenTogether.resolveSwitchTarget(invite.serverUrl, custom, custom))
        }
    }
}
