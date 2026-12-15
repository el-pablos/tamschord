package com.tams.chord.data.listentogether

import android.content.Intent
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.net.URI
import java.net.URLDecoder
import java.net.URLEncoder

data class ParsedJamInvite(
    val code: String,
    val serverUrl: String? = null,
)

/** Relays a TamsChord web or scheme invite from [com.tams.chord.MainActivity] to Compose. */
object JamInviteLink {

    private const val EXTRA_CONSUMED = "tamschord.jamInviteConsumed"
    private const val CUSTOM_SCHEME = "tamschord"
    private const val CUSTOM_HOST = "party"

    private val _pending = MutableStateFlow<ParsedJamInvite?>(null)
    val pending: StateFlow<ParsedJamInvite?> = _pending.asStateFlow()

    /** Reads a web invite from a cold launch or a new intent on the existing task. */
    fun consume(intent: Intent?): Boolean {
        if (
            intent == null ||
            intent.action != Intent.ACTION_VIEW ||
            intent.getBooleanExtra(EXTRA_CONSUMED, false)
        ) return false

        val invite = parseInvite(intent.dataString) ?: return false
        intent.putExtra(EXTRA_CONSUMED, true)
        _pending.value = invite
        return true
    }

    fun handled() {
        _pending.value = null
    }

    /** Returns the normalized party code only for the public invite URL shape. */
    fun parse(value: String?, origin: String = ListenTogether.defaultServer): String? = parseInvite(value, origin)?.code

    /**
     * Parses an incoming invite:
     * 1. tamschord://party/<CODE>?server=<SERVER>
     * 2. https://<party-host>/invite/<CODE>?server=<SERVER>
     */
    fun parseInvite(value: String?, origin: String = ListenTogether.defaultServer): ParsedJamInvite? {
        val uri = runCatching { URI(value ?: return null) }.getOrNull() ?: return null
        val scheme = uri.scheme?.lowercase() ?: return null
        val host = uri.host?.lowercase() ?: return null
        val query = uri.rawQuery
        if (uri.rawUserInfo != null) return null
        val server = extractQueryParam(query, "server")?.let {
            val parsed = ListenTogether.parseAndNormalizeServerUrl(it) as? ServerUrlValidationResult.Valid
            parsed?.normalizedUrl?.takeIf(String::isNotEmpty) ?: return null
        }

        // 1. Custom scheme: tamschord://party/<CODE> or tamschord://party?code=<CODE>
        if (scheme == CUSTOM_SCHEME && host == CUSTOM_HOST && uri.port == -1) {
            val pathPart = uri.path.orEmpty().removePrefix("/").takeIf { it.isNotBlank() }
            val candidate = pathPart ?: extractQueryParam(query, "code") ?: return null
            val code = cleanCode(candidate) ?: return null
            return ParsedJamInvite(code = code, serverUrl = server)
        }

        val code = JamInvite.parse(value, origin) ?: return null
        return ParsedJamInvite(code, server ?: origin)
    }

    fun url(code: String, customServer: String? = null, origin: String = ListenTogether.defaultServer): String {
        val base = customServer?.trim()?.trimEnd('/').orEmpty().ifBlank { origin }
        return if (base.isBlank()) schemeUrl(code) else JamInvite.url(code, base)
    }

    internal fun needsSwitchConfirmation(target: String, active: String, preferred: String): Boolean =
        target != active || (preferred.isNotBlank() && preferred != target)

    fun schemeUrl(code: String, customServer: String? = null): String {
        val normalizedCode = code.uppercase()
        val base = customServer?.trim()?.trimEnd('/')
        return if (!base.isNullOrBlank()) {
            val encoded = runCatching { URLEncoder.encode(base, "UTF-8") }.getOrDefault(base)
            "tamschord://party/$normalizedCode?server=$encoded"
        } else {
            "tamschord://party/$normalizedCode"
        }
    }

    private val CODE = Regex("[A-Za-z0-9]{${ListenTogether.CODE_LENGTH}}")

    private fun cleanCode(raw: String): String? {
        return raw.takeIf { CODE.matches(it) }?.uppercase()
    }

    private fun extractQueryParam(query: String?, paramName: String): String? {
        if (query.isNullOrBlank()) return null
        return query.split('&').asSequence()
            .map { it.split('=', limit = 2) }
            .firstOrNull { it.isNotEmpty() && it[0].equals(paramName, ignoreCase = true) }
            ?.getOrNull(1)
            ?.let { runCatching { URLDecoder.decode(it, "UTF-8") }.getOrDefault(it) }
    }
}
