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
