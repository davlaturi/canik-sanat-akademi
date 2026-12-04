# Canik Sanat Akademi

## Yerel çalıştırma

Bu klasörde `npm ci` ardından `npm start` çalıştırın. Uygulama http://127.0.0.1:8784 adresinde açılır. Node.js 22 veya üzeri önerilir. İsteğe bağlı `PORT` ve `ACADEMY_DATA` ortam değişkenleri adresin portunu ve veri klasörünü belirler. Varsayılan veri klasörü burada bulunan `.local-data` klasörüdür. Sunucuyu durdurduktan sonra klasörün tamamını kopyalayarak yedek alabilirsiniz.

İlk açılışta Akademi Defteri'nden yönetici hesabı oluşturulur. Yönetim ekranında eğitmen ve aile hesapları oluşturabilir, öğrencileri bu hesaplara bağlayabilirsiniz. Veli ve öğrenci aynı salt okunur rolü kullanır. Hazır yönetici parolası yoktur.

Deneme başvurularını açmak için kurumun onayladığı aydınlatma metnini Kurum ayarları'na girin. Aynı ekran kurumsal WhatsApp numarasını ve iptal eşiğini içerir. Eğitmenler için gerçek biyografi ve doğrudan performans medya adresleri ekleyin, sonra profili yayımlayın. Görsel paylaşım izni isteğe bağlıdır. Gerçek medya veya iletişim kişilerinin yerini tutan otomatik kayıtlar eklenmez.

## Modüller

- Vitrin ve başvurular `src/showcase.js`
- Takvim, öğrenci dosyaları, veli paneli ve yönetim `src/panel.js`
- Oturum ve sayfa yönlendirme `src/main.js`
- Sunucu erişim ve veri işlemleri `server/`
- PostgreSQL veri modeli `supabase/migrations/001_academy.sql`
- Otomatik kabul testleri `npm test`

Eski tarayıcı kayıtları aynı adres ve tarayıcıda Yönetim → Eski kayıtları aktar bölümünde seçilerek aktarılır. Yalnızca seçilen öğrenciler ve bağlı plan/dersler tek işlemde yazılır. Tekrar aktarılan öğrenci atlanır.

## Yayın sınırı

Bu sürüm yerel Node.js API, HTTP-only oturum çerezi ve disk üzerinde PGlite (PostgreSQL) kullanır. Materyaller özel tabloda saklanır ve yetki denetimli uçtan indirilir. GitHub Pages statik dosyaları tek başına bu API'yi çalıştırmaz. Canlı yayın aşamasında kimlik doğrulamayı Supabase Auth'a, komutları yetkili sunucu işlevlerine, materyalleri Supabase özel Storage alanına bağlamak gerekir. Şema uygulama kaynağıyla sürümlenir. Yerel parola tabloları ve kişisel veri klasörleri canlı projeye aktarılmamalıdır.

