
# --- Kod küçültme (R8) kuralları ---
# Kendi sınıflarımız olduğu gibi kalsın.
-keep class tv.dukkan.dolmusduragi.** { *; }
# Çökme raporlarında satır numarası görünsün.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
