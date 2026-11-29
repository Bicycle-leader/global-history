(() => {
  const bySa = "https://creativecommons.org/licenses/by-sa/";
  const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";
  const pd = "https://creativecommons.org/publicdomain/mark/1.0/";
  const commons = "https://commons.wikimedia.org/wiki/File:";
  const thumb = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
  const photo = (path, page, alt, credit, license, licenseUrl, caption) =>
    ({src:thumb+path, source:commons+page, alt, credit, license, licenseUrl, caption});
  const declaration = photo("b/b9/Declaration_des_droits_de_lhomme_et_du_citoyen.jpg/500px-Declaration_des_droits_de_lhomme_et_du_citoyen.jpg","Declaration_des_droits_de_lhomme_et_du_citoyen.jpg","두 석판에 인권 선언문을 그린 회화","Jean-Jacques-François Le Barbier","퍼블릭 도메인",pd,"1789년 인권 선언문의 조항을 그려 넣은 르 바르비에의 회화.");
  window.STUDY_ART_LINKS = {
    "암사동 빗살무늬 토기": photo("4/49/Earthenware_jar_from_Korea.jpg/500px-Earthenware_jar_from_Korea.jpg","Earthenware_jar_from_Korea.jpg","암사동에서 출토된 뾰족한 바닥의 빗살무늬 토기","Szilas","CC BY-SA 4.0",bySa+"4.0/","그릇 바닥과 몸통에 난 반복 무늬를 함께 볼 수 있습니다."),
    "석굴암과 불국사": photo("1/1c/Seokguram,_Gyeongju.jpg/330px-Seokguram,_Gyeongju.jpg","Seokguram,_Gyeongju.jpg","경주 석굴암 주실의 본존불","Ken Eckert","CC BY-SA 4.0",bySa+"4.0/","두 유산 가운데 석굴암의 본존불입니다."),
    "금속활자본 『직지』": photo("d/d7/Jikji_pages.jpg/330px-Jikji_pages.jpg","Jikji_pages.jpg","1377년 간행된 직지 하권의 두 쪽","프랑스 국립도서관 디지털 영인","퍼블릭 도메인",pd,"프랑스 국립도서관 소장본의 4v~5r면입니다."),
    "수원 화성": photo("0/0d/Hwaseong.Fortress-Janganmun.01.jpg/330px-Hwaseong.Fortress-Janganmun.01.jpg","Hwaseong.Fortress-Janganmun.01.jpg","수원 화성의 북문인 장안문","d’n’c","CC BY-SA 2.0",bySa+"2.0/","수원 화성의 장안문과 성벽."),
    "진시황릉 병마용": photo("4/43/Terracotta_Army_-_Pit_1.jpg/960px-Terracotta_Army_-_Pit_1.jpg","Terracotta_Army_-_Pit_1.jpg","진시황릉 병마용 1호갱의 도용","H2v5o68z","CC0 1.0",cc0,"중국 시안 진시황릉 병마용 1호갱."),
    "파르테논": photo("b/bb/Parthenon-Acropolis-Athens-Greece.jpg/330px-Parthenon-Acropolis-Athens-Greece.jpg","Parthenon-Acropolis-Athens-Greece.jpg","아테네 아크로폴리스의 파르테논 신전","Rambling Traveler","CC BY-SA 3.0",bySa+"3.0/","아테네 파르테논의 기단과 바깥 기둥."),
    "타지마할": photo("9/91/TAJ_MAHAL_FRONT_VIEW.jpg/330px-TAJ_MAHAL_FRONT_VIEW.jpg","TAJ_MAHAL_FRONT_VIEW.jpg","인도 아그라 타지마할 정면","Rkhandelwal104","CC BY-SA 4.0",bySa+"4.0/","타지마할의 대리석 영묘, 미나레트, 정원이 이루는 대칭 구도."),
    "프랑스 인간과 시민의 권리 선언": declaration,
    "〈인간과 시민의 권리 선언〉 기록": declaration
  };
})();
