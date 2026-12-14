package com.tams.chord.data.listentogether

/**
 * The public invite URL for a party, and the only shape that is accepted back.
 *
 * Shared because both applications have to agree on it exactly: a link built on one and opened on
 * the other must resolve to the same code, and a link that is not this shape must be refused on
 * both rather than half-parsed into a join attempt.
 */
object JamInvite {

    /** How many characters a party code carries. */
    const val CODE_LENGTH = 6

    /** The normalized party code, for the public invite URL shape only. */
    fun parse(value: String?, origin: String): String? {
        if (!origin.startsWith("https://", ignoreCase = true)) return null
        val text = value?.trim() ?: return null
        val prefix = "$origin/invite/"
        if (!text.startsWith(prefix, ignoreCase = true)) return null
        // Not removePrefix: it is case-sensitive, and the check above is not.
        val code = text.substring(prefix.length).substringBefore('?').substringBefore('#')
        if (code.length != CODE_LENGTH || code.any { it !in 'a'..'z' && it !in 'A'..'Z' && it !in '0'..'9' }) return null
        return code.uppercase()
    }

    fun url(code: String, origin: String): String = "$origin/invite/${code.uppercase()}"
}
