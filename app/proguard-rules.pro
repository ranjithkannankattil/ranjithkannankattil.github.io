# Radio Velvet: R8 rules (from 2.10). Keep this list short: Play counts how much code is obfuscated.

# readable crash reports (line numbers; names come back through the uploaded mapping file)
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Cast finds its options class by name, written in AndroidManifest.xml meta-data
-keep class com.ranjithkb.radionative.VelvetCastOptions { <init>(); }

# org.json / Firebase REST: we build and read JSON by hand, nothing reflective to keep.
# Media3, Cast, the car library and Compose ship their own rules.
-dontwarn com.google.errorprone.annotations.**
-dontwarn javax.annotation.**
