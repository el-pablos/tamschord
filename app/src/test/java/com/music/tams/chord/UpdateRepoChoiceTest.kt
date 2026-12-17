package com.tams.chord

import com.tams.chord.data.AppUpdateChecker
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** Candidate ordering is independent of the one trusted release endpoint. */
class UpdateRepoChoiceTest {

    private fun candidate(version: String, repo: String) = AppUpdateChecker.Candidate(
        release = buildJsonObject { put("html_url", JsonPrimitive("https://github.com/$repo/releases/tag/v$version")) },
        version = version,
        asset = null,
    )

    private fun repoOf(c: AppUpdateChecker.Candidate?) =
        c?.release?.get("html_url")?.toString()?.substringAfter("github.com/")?.substringBefore("/releases")

    @Test
    fun `before the move only the old repo answers`() {
        val best = AppUpdateChecker.newest(listOf(null, candidate("1.11.1", "owner/previous")))
        assertEquals("1.11.1", best?.version)
    }

    @Test
    fun `a newer release on the new repo wins`() {
        val best = AppUpdateChecker.newest(
            listOf(candidate("1.12", "owner/current"), candidate("1.11.1", "owner/previous")),
        )
        assertEquals("1.12", best?.version)
        assertEquals("owner/current", repoOf(best))
    }

    @Test
    fun `a newer release on the old repo wins too`() {
        val best = AppUpdateChecker.newest(
            listOf(candidate("1.12", "owner/current"), candidate("1.12.1", "owner/previous")),
        )
        assertEquals("1.12.1", best?.version)
    }

    @Test
    fun `the same release through the old address goes by the new repo`() {
        val best = AppUpdateChecker.newest(
            listOf(candidate("1.12", "owner/current"), candidate("1.12", "owner/previous")),
        )
        assertEquals("owner/current", repoOf(best))
    }

    @Test
    fun `a release beats the beta of the same version`() {
        val best = AppUpdateChecker.newest(
            listOf(candidate("1.12-beta1", "owner/current"), candidate("1.12", "owner/previous")),
        )
        assertEquals("1.12", best?.version)
    }

    @Test
    fun `neither repo answering offers nothing`() {
        assertNull(AppUpdateChecker.newest(listOf(null, null)))
    }
}
