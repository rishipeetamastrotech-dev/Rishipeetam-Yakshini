package com.rishipeetam.yakshini

import android.speech.tts.TextToSpeech
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager
import java.util.Locale

/** Reads text with the phone's own text-to-speech engine. */
class DeviceTtsModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private var engine: TextToSpeech? = null
  private var ready = false

  override fun getName() = "DeviceTts"

  @ReactMethod
  fun speak(text: String, lang: String, rate: Double, times: Double, promise: Promise) {
    val run = {
      val tts = engine
      if (tts == null || !ready || tts.setLanguage(Locale(lang, "IN")) < TextToSpeech.LANG_AVAILABLE) {
        promise.resolve(false)
      } else {
        tts.setSpeechRate(rate.toFloat())
        tts.stop()
        for (i in 0 until times.toInt()) tts.speak(text, TextToSpeech.QUEUE_ADD, null, "u$i")
        promise.resolve(true)
      }
    }
    if (ready) run()
    else {
      engine?.shutdown()
      engine = TextToSpeech(reactApplicationContext) { status ->
        ready = status == TextToSpeech.SUCCESS
        run()
      }
    }
  }

  @ReactMethod
  fun stop() {
    engine?.stop()
  }

  override fun invalidate() {
    engine?.shutdown()
    engine = null
    ready = false
    super.invalidate()
  }
}

class DeviceTtsPackage : ReactPackage {
  @Deprecated("Legacy module registration, served through the interop layer")
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = listOf(DeviceTtsModule(reactContext))
  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
