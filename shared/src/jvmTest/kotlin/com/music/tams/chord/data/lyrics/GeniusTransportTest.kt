package com.tams.chord.data.lyrics

import okhttp3.mockwebserver.MockResponse
import okhttp3.mockwebserver.MockWebServer
import java.io.IOException
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNull

class GeniusTransportTest {
    @Test
    fun `search reads direct hits and the web song section`() {
        val url = "https://genius.com/Example-night-lyrics"
        val hit = """{"type":"song","result":{"title":"Night","artist_names":"Example","url":"$url"}}"""
        val official = """{"response":{"hits":[$hit]}}"""
        val web = """{"response":{"sections":[{"type":"artist"},{"type":"song","hits":[$hit]}]}}"""
        assertEquals(url, Genius.songUrlFromResponse(official, "Night", "Example"))
        assertEquals(url, Genius.songUrlFromResponse(web, "Night", "Example"))
        assertNull(Genius.songUrlFromResponse(official.replace("genius.com/", "genius.com.example.org/"), "Night", "Example"))
        assertNull(Genius.songUrlFromResponse(official.replace("https://", "http://"), "Night", "Example"))
        assertNull(Genius.songUrlFromResponse(official.replace("song", "artist"), "Night", "Example"))
        assertNull(Genius.songUrlFromResponse("""{"response":{"hits":[]}}""", "Night", "Example"))
    }

    @Test
    fun `a challenge page must not look like missing lyrics`() {
        MockWebServer().use { server ->
            server.enqueue(MockResponse().setHeader("cf-mitigated", "challenge").setBody("<html></html>"))
            assertFailsWith<IOException> { Genius.httpGet(server.url("/track").toString()) }
            assertEquals(1, server.requestCount)
        }
    }

    @Test
    fun `a refused request is not a missing song`() {
        MockWebServer().use { server ->
            for (status in listOf(403, 429)) {
                server.enqueue(MockResponse().setResponseCode(status))
                val url = server.url("/api/search/multi?q=private").toString()
                val error = assertFailsWith<IOException> { Genius.httpGet(url) }
                assertEquals("Genius HTTP $status", error.message)
            }
            server.enqueue(MockResponse().setResponseCode(404))
            assertNull(Genius.httpGet(server.url("/missing").toString()))
            assertEquals(3, server.requestCount)
        }
    }
}
