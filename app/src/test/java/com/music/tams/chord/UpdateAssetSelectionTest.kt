package com.tams.chord

import com.tams.chord.data.AppUpdateChecker
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.addJsonObject
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonArray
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

    private fun releaseWith(
        vararg names: String,
        draft: Boolean = false,
        prerelease: Boolean = false,
        state: String = "uploaded",
        url: String? = null,
    ) = buildJsonObject {
        put("tag_name", "v1.12")
        put("draft", draft)
        put("prerelease", prerelease)
        putJsonArray("assets") {
            for (name in names) addJsonObject {
                put("name", name)
                put("browser_download_url", url ?: "https://x/$name")
                put("state", state)
            }
        }
    }

    @Test
    fun `TV skips newer phone-only releases and keeps the chosen release metadata`() {
        val releases = JsonArray(listOf(releaseWith("TamsChord-v1.12.apk"), release))
        val update = AppUpdateChecker.findTvUpdate(releases, listOf("arm64-v8a"), "TamsChordTV-")
        assertEquals(release, update?.release)
        assertEquals("1.9.1", update?.version)
        assertEquals("TamsChordTV-v1.9.1.apk", update?.asset?.name)
        assertEquals("d".repeat(64), update?.asset?.sha256)
        assertEquals(90L, update?.asset?.size)
    }

    @Test
    fun `TV compares APK versions numerically, not release tags or order`() {
        val releases = JsonArray(listOf(
            releaseWith("TamsChordTV-v1.9.apk"),
            releaseWith("TamsChordTV-v1.10.1_universal.apk", "TamsChordTV-v1.10.1_arm64-v8a.apk"),
        ))
        val update = AppUpdateChecker.findTvUpdate(releases, listOf("arm64-v8a"), "TamsChordTV-")
        assertEquals("1.10.1", update?.version)
        assertEquals("TamsChordTV-v1.10.1_arm64-v8a.apk", update?.asset?.name)
    }

    @Test
    fun `TV ignores drafts, prereleases, invalid versions and incompatible APKs`() {
        val releases = JsonArray(listOf(
            releaseWith("TamsChordTV-v2.0.apk", draft = true),
            releaseWith("TamsChordTV-v1.99.apk", prerelease = true),
            releaseWith("TamsChordTV-latest.apk"),
            releaseWith("TamsChordTV-v2.bad.apk"),
            releaseWith("TamsChordTV-v1.12_x86_64.apk"),
            releaseWith("TamsChord-v1.12.apk"),
        ))
        assertNull(AppUpdateChecker.findTvUpdate(releases, listOf("arm64-v8a"), "TamsChordTV-"))
    }

    @Test
    fun `phone ignores releases without an uploaded phone APK`() {
        val other = releaseWith("TamsChord-v1.12.apk.sha256", "TamsChordTV-v1.12.apk", "TamsChordWear-v1.12.apk")
        val pending = releaseWith("TamsChord-v1.12.apk", state = "starter")
        for (item in listOf(releaseWith(), other, pending)) {
            assertNull(AppUpdateChecker.findPhoneUpdate(item, listOf("arm64-v8a"), "TamsChord-"))
        }
    }

    @Test
    fun `phone offers only the release page when no APK can be downloaded`() {
        val split = releaseWith("TamsChord-v1.12_x86_64.apk")
        val missingUrl = releaseWith("TamsChord-v1.12.apk", url = "")
        for (item in listOf(split, missingUrl)) {
            val update = AppUpdateChecker.findPhoneUpdate(item, listOf("arm64-v8a"), "TamsChord-")
            assertEquals("1.12", update?.version)
            assertNull(update?.asset)
        }
    }

    @Test
    fun `phone keeps the in-app download when a compatible APK exists`() {
        val split = releaseWith("TamsChord-v1.12_universal.apk", "TamsChord-v1.12_arm64-v8a.apk")
        val update = AppUpdateChecker.findPhoneUpdate(split, listOf("arm64-v8a"), "TamsChord-")
        assertEquals("https://x/TamsChord-v1.12_arm64-v8a.apk", update?.asset?.url)
    }
}
