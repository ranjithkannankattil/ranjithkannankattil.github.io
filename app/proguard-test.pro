# Only for emulator checks on the release build (-PtestRelease). Never used for builds people install.
# The test tools (runner, Compose test, MediaBrowser client) use androidx/Kotlin/Guava classes that the shipped app
# doesn't, and shrinking removed them (2 Dec 2026: the runner crashed at start on androidx.tracing.Trace). So for
# tests our own code and those support libraries stay whole; the libraries that play the radio — Media3, Cast,
# media router and the car library — are still shrunk and renamed exactly as in the Play version.
-keep class com.ranjithkb.radionative.** { *; }
-keep class !androidx.media3.**,!androidx.mediarouter.**,!androidx.car.**,androidx.** { *; }
-keep class kotlinx.** { *; }
-keep class kotlin.** { *; }
-keep class com.google.common.** { *; }
-keep class org.junit.** { *; }
-dontwarn **
