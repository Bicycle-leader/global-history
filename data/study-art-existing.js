(() => {
  const cc = version => "https://creativecommons.org/licenses/by-sa/"+version+"/";
  const pd = "https://creativecommons.org/publicdomain/mark/1.0/";
  const fields = (src, alt, credit, source, license, licenseUrl, caption) =>
    ({src, alt, credit, source, license, licenseUrl, caption});
  const borobudur = fields("assets/photos/borobudur.jpg","인도네시아 보로부두르 사원의 탑과 능선","Christopher Michel","https://commons.wikimedia.org/wiki/File:Borobudur_Sunrise_and_Volcano_View.jpg","CC BY-SA 4.0",cc("4.0"),"보로부두르 사원의 현장 사진. 웹 표시용으로 크기와 압축률을 조정했습니다.");
  const mother = fields("assets/objects/migrant.jpg","도로시아 랭이 촬영한 어머니와 아이들","Dorothea Lange · 미국 의회도서관","https://guides.loc.gov/migrant-mother/images/","퍼블릭 도메인",pd,"1936년 캘리포니아 니포모의 농업 노동자 가족.");
  window.STUDY_ART_EXISTING = {
    "보로부두르 불교 사원":borobudur,
    "보로부두르 사원":borobudur,
    "도로시아 랭의 〈이주민 어머니〉":mother,
    "〈이주민 어머니〉":mother,
    "금속활자본 『직지』":fields("assets/objects/jikji.svg","직지 금속활자의 조판을 설명한 관찰 도해","시대지도 설명 도해","https://gallica.bnf.fr/ark:/12148/btv1b10527116j","","","금속활자로 찍은 본문을 읽기 위한 관찰 도해입니다. 원본은 소장기관의 디지털 자료에서 볼 수 있습니다."),
    "괴베클리 테페의 T자형 기둥":fields("assets/photos/gobekli.jpg","괴베클리 테페 발굴 현장의 T자형 돌기둥","Kerimbesler","https://commons.wikimedia.org/wiki/File:Gobeklitepe.jpg","CC BY-SA 4.0",cc("4.0"),"유적 발굴 현장. 웹 표시용으로 크기와 압축률을 조정했습니다."),
    "기자의 대피라미드":fields("assets/photos/giza.jpg","기자 고원의 피라미드 전경","Benjamin Inbar","https://commons.wikimedia.org/wiki/File:Giza_Pyramids_Panorama.jpg","CC BY-SA 4.0",cc("4.0"),"쿠푸의 대피라미드가 있는 기자 피라미드군. 웹 표시용으로 크기와 압축률을 조정했습니다."),
    "앙코르 와트":fields("assets/photos/angkor.jpg","해가 뜰 무렵의 앙코르 와트 사원 전경","Martaapue","https://commons.wikimedia.org/wiki/File:Angkor_Wat_in_Cambodia.jpg","CC0 1.0","https://creativecommons.org/publicdomain/zero/1.0/","앙코르 와트의 일출."),
    "아이언브리지":fields("assets/photos/ironbridge.jpg","세번강을 건너는 주철 아치교 아이언브리지","Jasonjsmith","https://commons.wikimedia.org/wiki/File:Ironbridge002.JPG","퍼블릭 도메인",pd,"영국 슈롭셔주 세번강의 아이언브리지."),
    "미국 독립선언서":fields("assets/photos/declaration.jpg","존 트럼불이 그린 독립선언서 초안 제출 장면","John Trumbull","https://commons.wikimedia.org/wiki/File:Declaration_of_Independence_(1819)%2C_by_John_Trumbull.jpg","퍼블릭 도메인",pd,"1776년 독립선언서 초안 제출을 그린 19세기 회화. 선언문 원본은 소장기관 자료에서 볼 수 있습니다.")
  };
})();
