package com.lab3

import android.nfc.NdefRecord
import android.nfc.NfcAdapter
import android.nfc.Tag
import android.nfc.tech.Ndef
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = NativeNfcModule.NAME)
class NativeNfcModule(reactContext: ReactApplicationContext) :
    NativeNfcSpec(reactContext) {

  private val adapter: NfcAdapter? = NfcAdapter.getDefaultAdapter(reactContext)

  override fun getName() = NAME

  override fun isSupported() = adapter != null

  override fun isEnabled() = adapter?.isEnabled == true

  override fun startScan() {
    val activity = reactApplicationContext.currentActivity ?: return
    val nfc = adapter ?: return
    activity.runOnUiThread {
      try {
        nfc.enableReaderMode(
          activity,
          { tag -> handleTag(tag) },
          NfcAdapter.FLAG_READER_NFC_A or NfcAdapter.FLAG_READER_NFC_B or
            NfcAdapter.FLAG_READER_NFC_F or NfcAdapter.FLAG_READER_NFC_V,
          null
        )
      } catch (_: Exception) {}
    }
  }

  override fun stopScan() {
    val activity = reactApplicationContext.currentActivity ?: return
    activity.runOnUiThread {
      try { adapter?.disableReaderMode(activity) } catch (_: Exception) {}
    }
  }

  override fun invalidate() {
    stopScan()
    super.invalidate()
  }

  private fun handleTag(tag: Tag) {
    val id = tag.id.joinToString(":") { "%02X".format(it) }
    var text = ""
    try {
      val ndef = Ndef.get(tag)
      if (ndef != null) {
        ndef.connect()
        val records = ndef.ndefMessage?.records ?: emptyArray()
        ndef.close()
        text = records.joinToString("\n") { parseRecord(it) }
      }
    } catch (_: Exception) {}

    emitOnTag(Arguments.createMap().apply {
      putString("id", id)
      putString("techs", tag.techList.joinToString(", ") { it.substringAfterLast('.') })
      putString("text", text)
    })
  }

  private fun parseRecord(r: NdefRecord): String {
    if (r.tnf == NdefRecord.TNF_WELL_KNOWN && r.type.contentEquals(NdefRecord.RTD_TEXT)) {
      val p = r.payload
      val langLen = p[0].toInt() and 0x3F
      val cs = if ((p[0].toInt() and 0x80) == 0) Charsets.UTF_8 else Charsets.UTF_16
      return String(p, 1 + langLen, p.size - 1 - langLen, cs)
    }
    return r.toUri()?.toString() ?: ""
  }

  companion object {
    const val NAME = "NativeNfc"
  }
}