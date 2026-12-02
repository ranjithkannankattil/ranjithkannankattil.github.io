# Only for emulator checks on the release build (-PtestRelease). Never used for builds people install.
# The tests call our own classes directly and drive the screens through Compose's test tools, so those stay whole
# here; Media3, Cast and the car library are still shrunk and renamed exactly as in the Play version.
-keep class com.ranjithkb.radionative.** { *; }
-keep class androidx.compose.** { *; }
-keep class kotlinx.coroutines.** { *; }
-keep class kotlin.** { *; }
-keep class androidx.test.** { *; }
-dontwarn **
