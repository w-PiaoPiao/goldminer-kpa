package com.goldminer.kpa

import android.annotation.SuppressLint
import android.app.Activity
import android.content.pm.ActivityInfo
import android.content.pm.ApplicationInfo
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.util.Log
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.IOException

/**
 * Gold Miner KPA - controller-first Android shell.
 *
 * The game itself lives in the HTML5 assets (assets root = <repo>/game).
 * It is served from a private https origin through shouldInterceptRequest:
 * that keeps fetch()/AudioContext/localStorage working while the app has no INTERNET permission.
 */
class MainActivity : Activity() {
    companion object {
        private const val TAG = "GoldMinerKPA"
        private const val APP_HOST = "goldminer.local"
        private const val START_URL = "https://goldminer.local/index.html"
    }

    private lateinit var web: WebView
    private var lastKeyDownAt = 0L
    private var lastHatDirection: String? = null
    private var lastDeviceLabel: String? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or WindowManager.LayoutParams.FLAG_FULLSCREEN)

        val root = FrameLayout(this)
        root.setBackgroundColor(Color.BLACK)
        web = WebView(this)
        web.setBackgroundColor(Color.BLACK)
        root.addView(web, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ))
        setContentView(root)
        hideSystemUi()

        val debuggable = (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
        WebView.setWebContentsDebuggingEnabled(debuggable)

        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = false
            setMediaPlaybackRequiresUserGesture(false)
            allowFileAccess = false
            allowContentAccess = false
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            useWideViewPort = false
            loadWithOverviewMode = false
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }
        web.isFocusable = true
        web.isFocusableInTouchMode = true
        web.isLongClickable = false
        web.setOnLongClickListener { true }
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.isVerticalScrollBarEnabled = false
        web.isHorizontalScrollBarEnabled = false
        web.addJavascriptInterface(Bridge(), "AndroidKPA")

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? {
                val url = request?.url ?: return super.shouldInterceptRequest(view, request)
                if (url.host != APP_HOST) return null
                val rel = (url.path ?: "").trimStart('/').ifEmpty { "index.html" }
                if (rel.contains("..")) return notFound()
                return try {
                    val stream = assets.open(rel)
                    val mime = mimeFor(rel)
                    val headers = mapOf(
                        "Cache-Control" to "no-cache",
                        "Access-Control-Allow-Origin" to "*"
                    )
                    WebResourceResponse(
                        mime,
                        if (isTextMime(mime)) "utf-8" else null,
                        200,
                        "OK",
                        headers,
                        stream
                    )
                } catch (e: IOException) {
                    Log.w(TAG, "asset not found: " + rel)
                    notFound()
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val host = request?.url?.host ?: return true
                return host != APP_HOST
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                Log.i(TAG, "page finished: " + url)
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                Log.e(TAG, "web error " + request?.url + " : " + error?.description + " code=" + error?.errorCode)
            }
        }

        web.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage): Boolean {
                Log.i(
                    TAG,
                    "console [" + consoleMessage.messageLevel() + "] " +
                        consoleMessage.message() + " (" + consoleMessage.sourceId() + ":" + consoleMessage.lineNumber() + ")"
                )
                return true
            }
        }

        web.loadUrl(START_URL)
        web.requestFocus()
    }

    private fun mimeFor(path: String): String {
        return when (path.substringAfterLast('.', "").lowercase()) {
            "html", "htm" -> "text/html"
            "js", "mjs" -> "application/javascript"
            "css" -> "text/css"
            "json" -> "application/json"
            "svg" -> "image/svg+xml"
            "png" -> "image/png"
            "webp" -> "image/webp"
            "jpg", "jpeg" -> "image/jpeg"
            "gif" -> "image/gif"
            "mp3" -> "audio/mpeg"
            "wav" -> "audio/wav"
            "ogg" -> "audio/ogg"
            "woff" -> "font/woff"
            "woff2" -> "font/woff2"
            else -> "application/octet-stream"
        }
    }

    private fun isTextMime(mime: String): Boolean {
        return mime.startsWith("text/") || mime == "application/javascript" ||
            mime == "application/json" || mime == "image/svg+xml"
    }

    private fun notFound(): WebResourceResponse {
        return WebResourceResponse(
            "text/plain", "utf-8", 404, "Not Found",
            emptyMap(), ByteArrayInputStream(ByteArray(0))
        )
    }

    private fun hideSystemUi() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            val c = window.insetsController
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                c.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE or
                    View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
                    View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or
                    View.SYSTEM_UI_FLAG_FULLSCREEN or
                    View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                )
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemUi()
    }

    private fun deviceLabel(device: InputDevice?): String {
        if (device == null) return "device=null"
        return device.name + " id=" + device.id + " v=" + device.vendorId + " p=" + device.productId +
            " src=" + Integer.toHexString(device.sources)
    }

    private fun sendAction(
        action: String,
        repeat: Boolean,
        keyCode: Int,
        keyName: String,
        label: String? = null
    ) {
        if (!::web.isInitialized) return
        if (label != null && label != lastDeviceLabel) {
            lastDeviceLabel = label
            web.evaluateJavascript("window.KPA_DEVICE && window.KPA_DEVICE(" + JSONObject.quote(label) + ");", null)
        }
        val js = "window.KPA_ACTION && window.KPA_ACTION(" +
            JSONObject.quote(action) + "," + repeat + "," + keyCode + "," + JSONObject.quote(keyName) + ");"
        web.evaluateJavascript(js, null)
        Log.i(TAG, "action=" + action + " repeat=" + repeat + " code=" + keyCode + " name=" + keyName + " " + (label ?: ""))
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val action = KpaKeymap.actionFor(event.keyCode) ?: return super.dispatchKeyEvent(event)
        if (event.action == KeyEvent.ACTION_DOWN) {
            lastKeyDownAt = SystemClock.uptimeMillis()
            sendAction(
                action,
                event.repeatCount > 0,
                event.keyCode,
                KeyEvent.keyCodeToString(event.keyCode),
                deviceLabel(event.device)
            )
        }
        return true
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        sendAction("sysback", false, KeyEvent.KEYCODE_BACK, "KEYCODE_BACK", null)
    }

    /**
     * Fallback for controllers that expose D-pad as HAT axes instead of DPAD key events.
     * KPA's own d-pad arrives as gamepad buttons per the KPA input notes, so this is only a backup.
     * We ignore all normal stick axes: KPA has no sticks and reports noise on them.
     */
    override fun onGenericMotionEvent(event: MotionEvent): Boolean {
        val src = event.source
        if ((src and InputDevice.SOURCE_JOYSTICK) == 0 && (src and InputDevice.SOURCE_GAMEPAD) == 0) {
            return super.onGenericMotionEvent(event)
        }
        val hx = event.getAxisValue(MotionEvent.AXIS_HAT_X)
        val hy = event.getAxisValue(MotionEvent.AXIS_HAT_Y)
        val dir = when {
            hy < -0.5f -> "up"
            hy > 0.5f -> "down"
            hx < -0.5f -> "left"
            hx > 0.5f -> "right"
            else -> null
        }
        if (dir != lastHatDirection) {
            lastHatDirection = dir
            if (dir != null && SystemClock.uptimeMillis() - lastKeyDownAt > 200) {
                sendAction(dir, false, 0, "HAT_" + dir.uppercase(), deviceLabel(event.device))
            }
        }
        return true
    }

    override fun onPause() {
        if (::web.isInitialized) {
            // Pause the timer before the app loses the foreground. onResume never auto-resumes.
            web.evaluateJavascript("window.KPA_SYSTEM_PAUSE && window.KPA_SYSTEM_PAUSE();", null)
            web.onPause()
        }
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        if (::web.isInitialized) {
            web.onResume()
            web.requestFocus()
            hideSystemUi()
        }
    }

    override fun onDestroy() {
        if (::web.isInitialized) {
            web.removeJavascriptInterface("AndroidKPA")
            web.destroy()
        }
        super.onDestroy()
    }

    private inner class Bridge {
        @JavascriptInterface
        fun exitApp() {
            runOnUiThread { finishAndRemoveTask() }
        }

        @JavascriptInterface
        fun log(msg: String) {
            Log.i(TAG, "js: " + msg)
        }
    }
}
