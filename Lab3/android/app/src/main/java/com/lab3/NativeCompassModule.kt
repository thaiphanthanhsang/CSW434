package com.lab3

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = NativeCompassModule.NAME)
class NativeCompassModule(reactContext: ReactApplicationContext) :
    NativeCompassSpec(reactContext), SensorEventListener {

  private val sensorManager =
      reactContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager
  private val accelerometer: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
  private val magnetometer: Sensor? = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD)

  private val gravity = FloatArray(3)
  private val geomagnetic = FloatArray(3)

  override fun getName() = NAME

  override fun isAvailable(): Boolean = accelerometer != null && magnetometer != null

  override fun start() {
    accelerometer?.let { sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }
    magnetometer?.let { sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }
  }

  override fun stop() {
    sensorManager.unregisterListener(this)
  }

  override fun invalidate() {
    stop()
    super.invalidate()
  }

  override fun onSensorChanged(event: SensorEvent) {
    val target = when (event.sensor.type) {
      Sensor.TYPE_ACCELEROMETER -> gravity
      Sensor.TYPE_MAGNETIC_FIELD -> geomagnetic
      else -> return
    }
    for (i in 0..2) {
      target[i] += 0.2f * (event.values[i] - target[i])
    }

    val rotation = FloatArray(9)
    val orientation = FloatArray(3)
    if (SensorManager.getRotationMatrix(rotation, null, gravity, geomagnetic)) {
      SensorManager.getOrientation(rotation, orientation)
      val azimuth = (Math.toDegrees(orientation[0].toDouble()) + 360.0) % 360.0
      emitOnHeading(Arguments.createMap().apply {
        putDouble("azimuth", azimuth)
      })
    }
  }

  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

  companion object {
    const val NAME = "NativeCompass"
  }
}