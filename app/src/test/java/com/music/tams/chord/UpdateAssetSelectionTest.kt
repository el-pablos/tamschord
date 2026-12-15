package com.tams.chord

import com.tams.chord.data.AppUpdateChecker
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class UpdateAssetSelectionTest {

    private val release = Json.parseToJsonElement(
        """
        {"assets":[
          {"name":"TamsChord-v1.9.1.apk","browser_download_url":"https://x/universal","state":"uploaded","digest":"sha256:${"a".repeat(64)}","size":100},
          {"name":"TamsChord-v1.9.1_arm64-v8a.apk","browser_download_url":"https://x/arm64","state":"uploaded","digest":"sha256:${"b".repeat(64)}","size":70},
          {"name":"TamsChord-v1.9.1_armeabi-v7a.apk","browser_download_url":"https://x/arm","state":"uploaded","digest":"sha256:${"c".repeat(64)}","size":60},
          {"name":"TamsChordTV-v1.9.1.apk","browser_download_url":"https://x/tv","state":"uploaded","digest":"sha256:${"d".repeat(64)}","size":90}
        ]}
        """.trimIndent(),
    ).jsonObject

    @Test
    fun `the device ABI split wins over the universal APK`() {
        val asset = AppUpdateChecker.selectUpdateApk(release, listOf("arm64-v8a", "armeabi-v7a"), "TamsChord-")
        assertEquals("TamsChord-v1.9.1_arm64-v8a.apk", asset?.name)
        assertEquals("https://x/arm64", asset?.url)
        assertEquals("b".repeat(64), asset?.sha256)
        assertEquals(70L, asset?.size)
    }

    @Test
    fun `the universal APK is the fallback when no ABI matches`() {
        val asset = AppUpdateChecker.selectUpdateApk(release, listOf("x86_64"), "TamsChord-")
        assertEquals("TamsChord-v1.9.1.apk", asset?.name)
    }

    @Test
    fun `named universal fallback respects the app prefix and ABI priority`() {
        val assets = Json.parseToJsonElement(
            """{"assets":[
                {"name":"TamsChord-v1.10.5_universal.apk","browser_download_url":"https://example.org/phone","state":"uploaded"},
                {"name":"TamsChordTV-v1.10.5_universal.apk","browser_download_url":"https://example.org/tv","state":"uploaded"},
                {"name":"TamsChordTV-v1.10.5_arm64-v8a.apk","browser_download_url":"https://example.org/tv64","state":"uploaded"}
            ]}""",
        ).jsonObject
        assertEquals("https://example.org/tv", AppUpdateChecker.selectUpdateApk(assets, emptyList(), "TamsChordTV-")?.url)
        assertEquals("https://example.org/phone", AppUpdateChecker.selectUpdateApk(assets, listOf("x86_64"), "TamsChord-")?.url)
        assertEquals("https://example.org/tv64", AppUpdateChecker.selectUpdateApk(assets, listOf("arm64-v8a"), "TamsChordTV-")?.url)
    }

    @Test
    fun `the TV APK is never selected by the phone prefix`() {
        val asset = AppUpdateChecker.selectUpdateApk(release, listOf("arm64-v8a"), "TamsChord-")
        assertEquals("TamsChord-v1.9.1_arm64-v8a.apk", asset?.name)
        assertNull(AppUpdateChecker.selectUpdateApk(release, emptyList(), "NoSuchPrefix-"))
    }

    @Test
    fun `a different or unreadable package is refused, never thrown`() {
        assertEquals(true, AppUpdateChecker.isExpectedPackage("com.tams.chord", "com.tams.chord"))
        // A dev build offered the release APK.
        assertEquals(false, AppUpdateChecker.isExpectedPackage("com.tams.chord", "com.dev.tamschord"))
        assertEquals(false, AppUpdateChecker.isExpectedPackage(null, "com.tams.chord"))
    }
}
