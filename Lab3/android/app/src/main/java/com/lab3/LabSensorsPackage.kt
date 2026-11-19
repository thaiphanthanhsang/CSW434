package com.lab3

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class LabSensorsPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    when (name) {
      NativeNfcModule.NAME -> NativeNfcModule(reactContext)
      NativeCompassModule.NAME -> NativeCompassModule(reactContext)
      else -> null
    }

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(
      NativeNfcModule.NAME to ReactModuleInfo(
        NativeNfcModule.NAME, NativeNfcModule.NAME, false, false, false, true
      ),
      NativeCompassModule.NAME to ReactModuleInfo(
        NativeCompassModule.NAME, NativeCompassModule.NAME, false, false, false, true
      )
    )
  }
}