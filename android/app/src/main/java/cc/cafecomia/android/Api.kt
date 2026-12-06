package cc.cafecomia.android

import android.content.Context
import android.net.Uri
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener
import java.security.MessageDigest
import java.security.SecureRandom
import android.util.Base64
import java.time.LocalDate
import java.time.ZoneId

private const val HOST = "https://cafecomia.cc"
fun json(vararg pairs: Pair<String, Any?>) = JSONObject().apply { pairs.forEach { put(it.first, it.second ?: JSONObject.NULL) } }
fun JSONObject.str(key: String) = if (isNull(key)) "" else optString(key, "")
fun JSONArray.objects(): List<JSONObject> = (0 until length()).mapNotNull { optJSONObject(it) }
fun absolute(url: String): String = when {
    url.startsWith("/") && !url.startsWith("//") -> HOST + url
    url.startsWith("https://") -> url
    else -> ""
}
class Api(context: Context) {
    private val prefs = EncryptedSharedPreferences.create(context, "cafe_session_v1",
        MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM)
    private val client = OkHttpClient.Builder().followRedirects(false).followSslRedirects(false).build()
    private val lock = kotlinx.coroutines.sync.Mutex()
    private suspend fun request(path: String, body: JSONObject? = null): Any? {
        lock.lock()
        try { return withContext(Dispatchers.IO) {
            val b = Request.Builder().url(HOST + path).header("Accept", "application/json").header("Cache-Control", "no-cache")
            if (body != null) {
                b.header("Origin", HOST)
                val cookies = listOf("cafe_session", "cafe_refresh").mapNotNull { k -> prefs.getString(k, null)?.let { k + "=" + it } }
                if (cookies.isNotEmpty()) b.header("Cookie", cookies.joinToString("; "))
                b.post(body.toString().toRequestBody("application/json".toMediaType()))
            }
            client.newCall(b.build()).execute().use { r ->
                val edit = prefs.edit()
                r.headers("Set-Cookie").forEach { raw ->
                    val c = Cookie.parse(r.request.url, raw)
                    if (c != null && c.name in listOf("cafe_session", "cafe_refresh")) {
                        if (c.expiresAt <= System.currentTimeMillis() || c.value.isBlank()) edit.remove(c.name) else edit.putString(c.name, c.value)
                    }
                }
                edit.apply()
                val text = r.body?.string().orEmpty()
                val parsed = try { JSONTokener(text).nextValue() } catch (_: Exception) { null }
                if (!r.isSuccessful) throw IllegalStateException((parsed as? JSONObject)?.str("error")?.takeIf { it.isNotBlank() } ?: "Não foi possível carregar (HTTP " + r.code + ").")
                if (parsed == null) throw IllegalStateException("Resposta inválida.")
                if (parsed == JSONObject.NULL) null else parsed
            }
        } } finally { lock.unlock() }
    }
    suspend fun action(name: String, data: JSONObject = JSONObject()) = request("/api/cafe/" + name, data)
    suspend fun public(vararg pairs: Pair<String, String>): List<JSONObject> {
        val query = Uri.Builder().apply { pairs.forEach { appendQueryParameter(it.first, it.second) } }.build().encodedQuery.orEmpty()
        return (request("/api/cafe/public?" + query) as JSONArray).objects()
    }
    suspend fun feed(mode: String, topic: String, q: String, offset: Int) =
        public("kind" to "feed", "mode" to mode, "topic" to topic, "q" to q, "offset" to offset.toString(), "limit" to "8")
    suspend fun article(slug: String) = public("kind" to "post", "slug" to slug).firstOrNull()
    suspend fun edition() = public("kind" to "edition", "date" to LocalDate.now(ZoneId.of("America/Sao_Paulo")).toString()).firstOrNull()
    private fun encode(bytes: ByteArray) = Base64.encodeToString(bytes, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
    suspend fun loginUrl(): String {
        val verifier = encode(ByteArray(32).apply { SecureRandom().nextBytes(this) })
        val challenge = encode(MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.US_ASCII)))
        prefs.edit().putString("pkce", verifier).putLong("pkce_created", System.currentTimeMillis()).apply()
        return (action("mobile-google-start", json("challenge" to challenge)) as JSONObject).str("url").also { require(it.startsWith("https://")) }
    }
    suspend fun finishLogin(code: String): JSONObject {
        val verifier = prefs.getString("pkce", null) ?: error("Login não iniciado.")
        require(System.currentTimeMillis() - prefs.getLong("pkce_created", 0) in 0..600000) { "Login expirado." }
        prefs.edit().remove("pkce").remove("pkce_created").apply()
        return action("mobile-google-exchange", json("code" to code, "verifier" to verifier)) as JSONObject
    }
}
