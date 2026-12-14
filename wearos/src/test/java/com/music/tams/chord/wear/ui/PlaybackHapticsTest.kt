package com.tams.chord.wear.ui

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PlaybackHapticsTest {
    @Test fun `pause and resume on the same track buzz`() {
        assertTrue(shouldBuzz("a", true, "a", false, enabled = true, ambient = false))
        assertTrue(shouldBuzz("a", false, "a", true, enabled = true, ambient = false))
    }

    @Test fun `initial sync duplicates and track changes stay quiet`() {
        assertFalse(shouldBuzz(null, null, "a", true, true, false))
        assertFalse(shouldBuzz("a", true, "a", true, true, false))
        assertFalse(shouldBuzz("a", true, "b", false, true, false))
        assertFalse(shouldBuzz("", true, "", false, true, false))
    }

    @Test fun `ambient and disabled haptics stay quiet`() {
        assertFalse(shouldBuzz("a", false, "a", true, true, true))
        assertFalse(shouldBuzz("a", true, "a", false, false, false))
    }
}
