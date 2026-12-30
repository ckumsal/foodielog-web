// Only the legs used on this trip. Each row follows the corresponding day's transport cards.
window.japanLines = {
15:[
'Keikyu + Toei Asakusa|Haneda|Shinagawa üzerinden Asakusa’da duran direkt tren|Asakusa A18',
'Keisei Access Express|Narita|Oshiage üzerinden Asakusa’da duran tren|Asakusa A18'],
16:[
'Toei Asakusa|Asakusa A18|Nishi-magome / Haneda|Higashi-ginza A11',
'Toei Asakusa|Higashi-ginza A11|Oshiage|Asakusa A18',
'Tsukuba Express|Asakusa TX03|Akihabara|Akihabara TX01',
'JR Yamanote|Akihabara|Ueno|Okachimachi',
'Ginza|Ueno-hirokoji G15|Asakusa|Asakusa G19'],
17:[
'Ginza|Asakusa G19|Shibuya|Omote-sando G02;Chiyoda|Omote-sando C04|Yoyogi-uehara|Meiji-jingumae C03',
'JR Yamanote|Harajuku|Ikebukuro|Shinjuku',
'JR Yamanote|Shinjuku|Shibuya ve Shinagawa|Shibuya',
'Ginza|Shibuya G01|Asakusa|Asakusa G19'],
18:[
'Ginza|Asakusa G19|Shibuya|Nihombashi G11;Tozai|Nihombashi T10|Nakano|Otemachi T09',
'Tozai|Otemachi T09|Nishi-funabashi|Kayabacho T11',
'Ginza|Nihombashi G11|Shibuya|Ginza G09;Hibiya|Ginza H09|Naka-meguro|Kamiyacho H05',
'Oedo|Azabu-juban E22|Daimon ve Ryogoku|Daimon E20;Toei Asakusa|Daimon A09|Oshiage|Asakusa A18'],
19:[
'Ginza|Asakusa G19|Shibuya|Ueno G16;JR Yamanote|Ueno|Tokyo ve Shinagawa|Tokyo',
'Shinkansen Nozomi|Tokyo|Shin-Osaka veya ötesi|Kyoto',
'Karasuma|Kyoto K13|Kokusaikaikan|Shijo K11',
'Hankyu Kyoto|Karasuma|Kyoto-kawaramachi|Kyoto-kawaramachi',
'Hankyu Kyoto|Kyoto-kawaramachi|Osaka-umeda|Karasuma'],
20:[
'Hankyu Kyoto|Karasuma|Osaka-umeda|Katsura;Hankyu Arashiyama|Katsura|Arashiyama|Arashiyama',
'Taksi|Arashiyama|Şoföre gösterin · 金閣寺|Kinkaku-ji',
'Otobüs 204 / 205|Kinkakuji-michi|Kitaoji Bus Terminal|Kitaoji;Karasuma|Kitaoji K04|Takeda|Shijo K11',
'Hankyu Kyoto|Karasuma|Kyoto-kawaramachi|Kyoto-kawaramachi'],
21:[
'Karasuma|Shijo K11|Takeda|Kyoto K13;JR Nara|Kyoto|Uji / Joyo / Nara · Yerel tren|Inari',
'Keihan|Fushimi-inari|Demachiyanagi · Yerel tren|Shichijo',
'Taksi|Shichijo|Şoföre gösterin · 五条坂|Gojo-zaka',
'Hankyu Kyoto|Kyoto-kawaramachi|Osaka-umeda|Karasuma'],
22:[
'Hankyu Kyoto|Karasuma|Limited Express · Osaka-umeda|Osaka-umeda;JR Osaka Loop|Osaka|Nishikujo|Fukushima',
'JR Osaka Loop|Fukushima|Osaka|Osaka;Midosuji|Umeda M16|Tennoji / Nakamozu|Shinsaibashi M19',
'Midosuji|Namba M20|Umeda üzerinden kuzeye|Umeda M16;JR Osaka Loop|Osaka|Nishikujo|Fukushima'],
23:[
'JR Osaka Loop|Fukushima|Osaka|Osaka;Midosuji|Umeda M16|Tennoji / Nakamozu|Namba M20',
'Kintetsu Nara|Osaka-Namba|Rapid Express · Kintetsu-Nara|Kintetsu-Nara',
'Nara Kotsu 2|Kintetsu-Nara|Saat yönünde|Todaiji Daibutsuden / Kasuga Taisha-mae',
'Taksi|Ninai Jaya yakınında|Şoföre gösterin · 平宗 奈良店|Hiraso',
'Kintetsu Nara|Kintetsu-Nara|Rapid Express · Osaka-Namba / Kobe-Sannomiya|Osaka-Namba;Midosuji|Namba M20|Tennoji / Nakamozu|Dobutsuen-mae M22',
'JR Osaka Loop|Shin-Imamiya|Taisho ve Nishikujo|Fukushima'],
24:[
'Taksi|Moxy Osaka Umeda|Şoföre gösterin · 大阪市中央卸売市場 本場|Endo Sushi',
'Sennichimae|Tamagawa S12|Minami-Tatsumi|Awaza S13;Chuo|Awaza C15|Nagata / Gakken-Nara-Tomigaoka|Tanimachi 4-chome C18',
'JR Osaka Loop|Osakajokoen|Kyobashi ve Temma|Osaka',
'Tanimachi|Higashi-Umeda T20|Yaominami|Minamimorimachi T21',
'Sakaisuji|Minamimorimachi K13|Tengachaya|Nagahoribashi K16;Nagahori Tsurumi-ryokuchi|Nagahoribashi N16|Taisho|Shinsaibashi N15',
'Midosuji|Namba M20|Umeda üzerinden kuzeye|Umeda M16;JR Osaka Loop|Osaka|Nishikujo|Fukushima'],
25:[
'JR Airport Rapid|Fukushima|Kansai-airport vagonları|Kansai-airport KIX',
'JR Osaka Loop|Fukushima|Osaka|Osaka;JR Haruka|Osaka|Kansai-airport|Kansai-airport KIX',
'Havalimanı otobüsü|HERBIS Osaka U2|Osaka Itami|Itami ITM']
};
// Short phrases for the server. The English/Japanese name may differ from daily menu wording.
window.japanOrders = [
'卵か野菜の朝食はありますか？','せいろそばと季節の天ぷらをお願いします。','うな重を4人前お願いします。',
'めざまし丼を4つお願いします。','鮭と昆布のおにぎりをお願いします。','穴子フライとタンシチューを2人前ずつお願いします。',
'スクランブルエッグとトーストをお願いします。','塩ラーメンに味玉を付けてください。チャーシューとワンタンは抜いてください。','季節のお刺身と、ちりめん山椒のご飯をお願いします。',
'今日のお味噌汁とおにぎり、卵をお願いします。','スリランカのライスとカレーをお願いします。','おまかせに中トロは入っていますか？ なければ中トロを一人一貫ずつ追加できますか？',
'焼き鮭のおにぎりをお願いします。','タン入りの焼肉セットを4人前お願いします。','季節のお刺身と鯖サンドをお願いします。',
'鮭のおにぎりはありますか？','精進料理をお願いします。','魚介の焼き物、にしん茄子、大根の煮物はありますか？',
'植物性の朝食プレートをお願いします。','鯖姿寿司をお願いします。','今日の魚を半分はお刺身、半分は塩焼きにできますか？',
'たまごサンドとコーヒーをお願いします。','よだれ鶏と白いご飯をお願いします。','ゴルゴンゾーラの焼きキャベツを二つと、和牛イチボを合計300〜400グラム、海鮮と和牛すじのお好み焼きを一枚ずつお願いします。',
'土鍋ご飯と季節の焼き魚をお願いします。','鯖と鮭の柿の葉寿司をお願いします。','海老、れんこん、アスパラ、牛肉の串カツをお願いします。',
'まぜ寿司を一皿お願いします。','ひや天うどんをお願いします。','厳選 黒毛和牛しゃぶコースを4人前お願いします。',
'コーヒーとモーニングのトースト、ゆで卵をお願いします。','ビーフカレーをお願いします。','鶏肉か魚か野菜の料理はありますか？'
];
