plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}
android {
    namespace = "com.ranjithkb.radionative"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.ranjithkb.radio"   // same as the earlier Radio app, so it updates in place
        minSdk = 26
        targetSdk = 36
        versionCode = 2000 + (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()   // above every earlier Radio build
        versionName = System.getenv("APP_VERSION") ?: "2.0.0"
        // Test builds ("Radio Velvet Dev"): a separate app next to the real one, never released
        val dev = System.getenv("DEV_BUILD") == "1"
        if (dev) applicationIdSuffix = ".dev"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        resValue("string", "app_name", if (dev) "Radio Velvet Dev" else "Radio Velvet")
        manifestPlaceholders["authScheme"] = if (dev) "com.ranjithkb.radio.dev" else "com.ranjithkb.radio"
    }
    signingConfigs {
        create("shared") {
            val ks = System.getenv("RADIO_KEYSTORE_PATH")
            if (ks != null && file(ks).exists()) {
                storeFile = file(ks); storePassword = System.getenv("RADIO_KEYSTORE_PASSWORD")
                keyAlias = "radio"; keyPassword = System.getenv("RADIO_KEYSTORE_PASSWORD")
            } else {
                storeFile = file(System.getProperty("user.home") + "/.android/debug.keystore")
                storePassword = "android"; keyAlias = "androiddebugkey"; keyPassword = "android"
            }
        }
    }
    // "web" = the APK on ranjithkb.com (updates itself); "play" = Google Play (Play does the updating)
    flavorDimensions += "store"
    productFlavors {
        create("web") { dimension = "store"; buildConfigField("boolean", "SELF_UPDATE", "true")
            // WhatsApp number for app notes ("whatsapp:" links): from a private build secret, never in the code
            buildConfigField("String", "WA_NUMBER", "\"" + (System.getenv("RADIO_WA_NUMBER") ?: "").filter { it.isDigit() } + "\"") }
        create("play") { dimension = "store"; buildConfigField("boolean", "SELF_UPDATE", "false")
            buildConfigField("String", "WA_NUMBER", "\"" + (System.getenv("RADIO_WA_NUMBER") ?: "").filter { it.isDigit() } + "\"") }
    }
    buildTypes {
        release {
            // Google Play asks for shrunk and obfuscated code (Play Console, 2 Dec 2026: "DEX code optimisation below
            // threshold, obfuscation 0%", fix by Feb 2027). R8 shrinks and renames the code; the mapping file goes to
            // Play with each release (scripts/play_upload.py) so crash reports stay readable.
            isMinifyEnabled = true; isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // emulator checks on the release build keep our own classes whole, so the tests can reach them;
            // the libraries (Media3, Cast, Car, Compose) are still shrunk exactly as shipped
            if (project.hasProperty("testRelease")) proguardFiles("proguard-test.pro")
            ndk { debugSymbolLevel = "SYMBOL_TABLE" }   // native symbols in the bundle (Play's second warning)
            signingConfig = signingConfigs.getByName("shared")
        }
        debug { signingConfig = signingConfigs.getByName("shared") }
    }
    // emulator checks run on the shrunk release build when asked (-PtestRelease), i.e. what people install
    testBuildType = if (project.hasProperty("testRelease")) "release" else "debug"
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true; buildConfig = true }
    testOptions { unitTests.isIncludeAndroidResources = true }
}
dependencies {
    val media3 = "1.5.1"
    implementation("androidx.media3:media3-exoplayer:$media3")
    implementation("androidx.media3:media3-exoplayer-hls:$media3")
    implementation("androidx.media3:media3-session:$media3")
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("androidx.browser:browser:1.8.0")
    implementation("sh.calvin.reorderable:reorderable:2.4.3")
    implementation("com.google.guava:guava:33.3.1-android")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-guava:1.9.0")
    // Cast to Chromecast / Google TV / Nest speakers
    implementation("androidx.media3:media3-cast:$media3")
    implementation("androidx.car.app:app:1.4.0")          // only to know when Android Auto connects / disconnects
    implementation("androidx.mediarouter:mediarouter:1.7.0")
    implementation("androidx.fragment:fragment-ktx:1.8.5")
    implementation("androidx.appcompat:appcompat:1.7.0")
    // Google Play's in-app "rate us" sheet (Play version only)
    "playImplementation"("com.google.android.play:review-ktx:2.0.2")
    "playImplementation"("com.google.android.play:app-update-ktx:2.1.0")     // in-app update (2.10.3)
    // screenshots of the screens in test builds (Robolectric, no phone needed)
    testImplementation("junit:junit:4.13.2")
    // the app tested on a real Android system (emulator on GitHub): .github/workflows/device-test.yml
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:rules:1.6.1")
    androidTestImplementation("androidx.media:media:1.7.0")
    androidTestImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    androidTestImplementation(platform("androidx.compose:compose-bom:2024.12.01"))
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    testImplementation("org.robolectric:robolectric:4.14.1")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
