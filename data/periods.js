(() => {
  // The common chronology is an index. Prehistoric technologies spread at different dates.
  const periods = [
    ["paleo",0,"구석기와 인류의 확산",-4000000,-10001,"인류의 선조는 아프리카에서 살았고, 훗날 현생 인류가 여러 대륙으로 이동했다. 뗀석기와 동굴 벽화는 사냥과 생활을 살피는 자료다.","한반도의 구석기 유적에서는 주먹도끼·찍개 같은 뗀석기가 발견된다. 연천 전곡리와 공주 석장리의 지층과 유물을 비교해 본다.","이동 생활과 뗀석기"],
    ["neo",0,"신석기와 농경·정착",-10000,-3501,"서아시아 등 여러 지역에서 서로 다른 시기에 작물을 기르고 가축을 길렀다. 정착이 늘면서 잉여 생산물, 저장, 분업의 조건이 마련됐다.","서울 암사동 등에서는 빗살무늬 토기와 움집 터가 남았다. 농경이 시작된 뒤에도 지역에 따라 어로와 채집이 중요했다.","간석기·토기·정착"],
    ["cities",1,"고대 문명의 탄생", -3500,-2301,"메소포타미아의 우루크와 이집트 나일강 유역에서는 도시와 국가가 성장했다. 인더스와 중국의 초기 도시 형성은 각자의 시간표를 따랐다.","같은 시기 한반도의 여러 지역에는 신석기 집단이 있었다. 동일한 연대라도 기술과 사회 조직을 가리키는 시대 이름은 지역마다 다르다.","관개·도시·문자"],
    ["bronze",1,"청동기 사회와 국가의 탄생",-2300,-1001,"인더스 도시의 계획 도로와 배수 시설, 상 왕조의 갑골문과 청동기가 도시와 국가의 다양한 모습을 보여 준다.","한반도의 청동기 시작 연대는 지역과 기준에 따라 다르다. 무문 토기와 농경, 지배층의 무덤과 청동기가 점차 등장했다.","청동기·무덤·계층"],
    ["states",1,"기원전 1000~501년 · 초기 국가의 성장",-1000,-501,"주 왕조의 질서가 변화했고, 지중해와 서아시아에서 도시국가와 여러 제국이 성장했다.","고인돌과 비파형 동검의 분포는 한반도와 요령 일대의 청동기 사회를 살피는 단서다. 고조선의 구체적 역사에는 문헌과 고고학 자료를 함께 활용한다.","고인돌·비파형 동검"],
    ["bce5",2,"기원전 5~4세기 · 초기 철기와 도시국가",-500,-301,"그리스 폴리스가 경쟁했고, 아케메네스 왕조와 마케도니아가 넓은 지역을 연결했다. 중국에서는 전국시대의 경쟁이 이어졌다.","이후 한반도에는 철기 사용이 확산되었다. 청동기와 철기의 경계는 지역마다 다르며, 철제 도구가 널리 보급되기까지 시간이 걸렸다.","폴리스·전국시대·철기"],
    ["bce3",2,"기원전 3세기 · 통일 제국",-300,-201,"진은 기원전 221년에 중국을 통일했다. 인도 마우리아 왕조의 아소카왕은 통치 이념과 백성이 지켜야 할 규범을 바위와 석주에 새겼다.","한반도와 중국 동북부 일대는 인구 이동과 물자 교류로 이어져 있었다. 철기 사용의 확산은 지역과 시기에 따라 차이가 있었다.","진시황·아소카·철제 도구"],
    ["bce2",2,"기원전 2세기 · 교역과 정복",-200,-101,"한은 장건을 서역에 파견했다. 지중해에서는 로마 공화정이 카르타고와의 전쟁을 거쳐 세력을 넓혔다.","위만이 고조선의 지배자가 된 뒤 고조선은 주변과 교역했다. 기원전 108년 고조선은 한의 공격으로 멸망했다.","장건·위만 조선"],
    ["bce1",2,"기원전 1세기 · 공화정과 왕국의 전환",-100,-1,"기원전 27년 옥타비아누스가 아우구스투스 칭호를 받았다. 로마의 공화정에서 제정으로 이어지는 전환점이다.","전통적 건국 연대가 이 세기에 놓이는 신라·고구려·백제의 초기 기록과, 각 나라가 지배 체제를 갖추는 후대의 과정을 구별한다.","아우구스투스·삼국의 성장"],
    ["c1",2,"서기 1세기 · 제국과 여러 나라",1,100,"로마 제정 아래 도로와 항구가 도시를 이었다. 79년 폼페이와 인근 지역이 화산재에 묻혔고, 그 흔적에 일상생활이 남았다.","고구려 등 여러 정치 세력이 성장했고, 낙동강 하류와 남해 연안의 여러 공동체는 철 자원과 가까운 지역을 연결했다.","폼페이·한반도의 여러 나라"],
    ["c2",2,"서기 2세기 · 대륙 교역과 지식",101,200,"로마의 지중해 교역과 인도양 항로가 여러 지역을 잇고, 한에서는 종이 제작 기술이 개선되었다. 교역로마다 상품과 기술의 전달 속도가 달랐다.","고구려는 국내성 일대를 중심으로 성장했다. 동해안의 옥저·동예와 남부의 삼한 등에서는 각기 다른 생활과 정치 질서가 이어졌다.","교역망·국내성"],
    ["c3",2,"서기 3세기 · 국가 성장과 제국 변화",201,300,"후한 멸망 뒤 중국은 삼국으로 나뉘었다. 홍해 교역의 악숨에서는 자체 주화를 주조하기 시작했다.","백제 고이왕대의 체제 정비와 낙동강 유역 가야의 철 생산을 살핀다. 같은 시기에 영역 지배와 교역 네트워크가 서로 다른 모습으로 발달했다.","악숨 주화·고이왕·가야 철"],
    ["c4",2,"서기 4세기 · 종교와 왕권",301,400,"313년 밀라노 칙령으로 그리스도교 신앙이 허용되었다. 380년 테살로니카 칙령은 니케아 신조에 기초한 그리스도교 신앙을 제국의 공식 신앙으로 삼았다.","고구려 소수림왕은 불교를 수용하고 태학을 세우며 율령을 반포했다. 백제의 근초고왕은 영토와 교류를 넓혔다.","그리스도교 공인·국교화·소수림왕"],
    ["c5",2,"서기 5세기 · 고대 제국과 삼국",401,500,"476년 서로마의 황제권이 막을 내렸고, 동로마 제국은 존속했다. 인도 아잔타에서는 새로운 석굴과 벽화가 제작되었다.","장수왕은 427년 평양으로 수도를 옮겼다. 고구려가 한성을 점령하자 백제는 475년 웅진으로 천도했다.","평양 천도·웅진 천도"],
    ["c6",3,"6세기 · 왕국의 재편",501,600,"유스티니아누스 황제는 로마법 정리를 추진했다. 중국에서는 수가 남북조의 분열을 끝냈다.","백제 성왕은 사비로 천도했다. 신라 진흥왕은 한강 유역을 확보하고 대가야를 병합했다.","로마법대전·진흥왕"],
    ["c7",3,"7세기 · 종교권과 동아시아 질서",601,700,"이슬람교가 아라비아반도에서 성립했다. 무함마드가 메카에서 메디나로 이주한 622년을 이슬람력의 기점으로 삼는다. 동아시아에서는 당이 성립했다.","신라가 당과 함께 백제·고구려를 무너뜨린 뒤 당과 전쟁을 벌였다. 698년 대조영이 세운 나라는 뒤에 발해라 불렸다.","헤지라·나당 전쟁·발해"],
    ["c8",3,"8세기 · 불교문화와 국제 교류",701,800,"당의 장안과 아바스 왕조의 바그다드는 다양한 문화가 교차하는 도시였다. 일본은 나라 시대에 불교 문화를 발전시켰다.","신라 경주의 불국사·석굴암은 통일신라의 불교문화를 보여 준다. 발해의 제도와 문화에는 고구려 계승과 당 문화 수용이 함께 드러난다.","장안·바그다드·석굴암"],
    ["c9",3,"9세기 · 해상 교역",801,900,"인도양과 동남아시아 해상 교역의 결절점들이 성장했다. 유럽 북부 사람들도 하천과 바닷길을 이용해 이동했다.","장보고는 828년 완도에 청해진을 설치했고, 신라·당·일본을 잇는 교역에 참여했다.","장보고·청해진"],
    ["c10",3,"10세기 · 새 왕조와 통일",901,1000,"오대십국 시기인 960년 조광윤이 송을 세웠다. 송은 979년 북한(北漢)을 무너뜨리며 분열기를 끝냈다.","왕건은 918년 고려를 건국하고 936년 후삼국을 통일했다. 발해가 거란에 멸망하자 일부 유민은 고려로 들어왔다.","송·왕건·후삼국 통일"],
    ["c11",4,"11세기 · 도시와 왕권",1001,1100,"송의 상업과 도시가 발달했다. 서유럽에서는 노르만인의 잉글랜드 정복과 십자군의 시작이 이어졌다.","고려는 거란의 침입을 겪었으며, 1019년 강감찬이 귀주에서 거란군을 크게 물리쳤다.","귀주 대첩·노르만 정복"],
    ["c12",4,"12세기 · 해상 교역과 사회 변동",1101,1200,"송의 항구와 동남아시아 도시들은 교역망으로 연결되었다. 앙코르 와트는 크메르 왕권과 종교의 관계를 보여 준다.","묘청의 서경 천도 운동, 1170년 무신정변은 고려 지배층 내부의 갈등을 보여 준다. 고려청자에서는 상감 기법이 발달했다.","무신정변·상감청자"],
    ["c13",4,"13세기 · 몽골 제국과 유라시아",1201,1300,"몽골은 유라시아에 걸친 제국을 세웠으며 상인과 사절의 이동도 넓어졌다.","몽골 침입에 맞서 고려는 강화도로 천도했고, 팔만대장경을 조성했다. 이후 원과의 정치 관계가 크게 달라졌다.","몽골 침입·강화 천도·대장경"],
    ["c14",5,"14세기 · 전염병과 왕조 교체",1301,1400,"흑사병으로 유럽과 인접 지역이 큰 피해를 입었다. 서아프리카 말리 제국의 군주 만사 무사의 메카 순례는 말리와 북아프리카·서아시아를 잇는 교역망을 보여 준다.","고려 말 공민왕은 개혁을 추진했고, 청주에서는 금속활자로 『직지』를 간행했다. 위화도 회군 이후 권력 구도가 바뀌면서 1392년 조선이 건국되었다.","흑사병·직지·조선 건국"],
    ["c15",5,"15세기 · 인쇄·항해와 지식",1401,1500,"명 정화의 항해, 오스만의 콘스탄티노폴리스 점령, 구텐베르크 인쇄는 서로 다른 지역의 변화를 보여 준다.","세종 때 훈민정음이 만들어져 1446년에 반포되었다. 성종 때 경국대전이 완성·반포되며 통치 체제가 정비되었다.","정화·훈민정음·경국대전"],
    ["c16",6,"16세기 · 대서양 교역과 전란",1501,1600,"대서양을 건너 사람·작물·질병이 이동했다. 아메리카 정복의 폭력과 강제 노동을 포토시 은 생산과 함께 살핀다.","훈구·사림의 갈등을 거쳐 사림의 영향이 커졌다. 1592년 임진왜란이 일어나 조선·일본·명이 전쟁에 휘말렸다.","은 교역·종교 개혁·임진왜란"],
    ["c17a",6,"1601~1650년 · 국제 교역과 전쟁",1601,1650,"네덜란드 동인도회사가 활동했고, 무굴의 타지마할이 착공됐다. 중국에서는 명에서 청으로 왕조가 교체되었다.","광해군 때 경기도에서 대동법을 처음 실시했다. 인조 때 정묘호란과 병자호란을 겪었다.","대동법·병자호란"],
    ["c17b",7,"1651~1700년 · 국가와 권리",1651,1700,"1688년 영국의 명예혁명 뒤 권리장전이 마련되었다. 군주의 권한을 둘러싼 논의가 제도에 반영됐다.","효종 때 북벌론이 제기되었다. 숙종 때에는 환국으로 집권 세력이 급격히 바뀌었다.","명예혁명·환국"],
    ["c18a",7,"1701~1750년 · 국가 운영과 상업",1701,1750,"대서양 교역망에는 상품 거래와 노예무역이 함께 얽혀 있었다. 아시아 각국의 재정과 상업도 지역에 따라 달라졌다.","영조는 탕평책으로 붕당 갈등을 완화하려 했다. 1750년 균역법을 시행해 양인의 군포 부담을 줄였다.","대서양 노예무역·균역법"],
    ["c18b",7,"1751~1800년 · 혁명과 개혁",1751,1800,"미국 독립과 프랑스 혁명은 정치적 권리의 근거를 바꿨다. 생도맹그의 노예들이 봉기하며 아이티 혁명이 시작되었다.","정조는 규장각을 육성하고 수원 화성을 건설했다. 신해통공으로 육의전을 제외한 시전 상인의 금난전권을 폐지했다.","프랑스 혁명·규장각·신해통공"],
    ["c19a",8,"1801~1850년 · 산업화와 시민사회",1801,1850,"공장 생산과 도시화가 노동의 조건을 바꿨다. 아이티가 독립했고 라틴아메리카의 독립 운동이 이어졌다.","19세기 전반 세도 정치 아래에서 여러 지방 사회의 불만이 쌓였다. 1811년 홍경래의 난이 일어났다.","공장제·홍경래의 난"],
    ["c19b",8,"1851~1875년 · 국제 질서의 충돌",1851,1875,"미국 남북 전쟁, 일본 메이지 유신, 수에즈 운하 개통은 전쟁·국가 개혁·교통망이 변하던 시대를 보여 준다.","흥선 대원군 집권기에 서원 철폐와 경복궁 중건이 추진되었다. 병인양요와 신미양요가 일어났다.","메이지 유신·병인양요·신미양요"],
    ["c19c",8,"1876~1900년 · 개항과 개혁",1876,1900,"제국주의 열강이 식민지를 재편하는 가운데 산업 생산과 세계 교역이 확대됐다.","강화도 조약, 임오군란, 갑신정변, 동학 농민 운동과 갑오개혁, 대한제국 수립의 원인과 순서를 구분한다.","강화도 조약·갑오개혁·대한제국"],
    ["c20a",8,"1901~1913년 · 제국주의와 국권 피탈",1901,1913,"미국·유럽·일본 등의 제국이 영향력을 확대했다. 중국에서는 신해혁명 뒤 공화국이 수립되었다.","1905년 을사늑약, 1907년 헤이그 특사 파견과 군대 해산, 1910년 국권 피탈의 순서를 살핀다.","을사늑약·헤이그 특사·신해혁명"],
    ["ww1",9,"1914~1918년 · 제1차 세계 대전",1914,1918,"총력전은 전선뿐 아니라 일터와 식량 배급에도 영향을 주었다. 1917년 러시아에서 두 차례 혁명이 일어났다.","일제의 무단 통치 아래 헌병 경찰제가 운영됐다. 국내외의 독립운동 단체는 교육·조직·군사 활동을 이어갔다.","총력전·러시아 혁명·무단 통치"],
    ["interwar1",9,"1919~1928년 · 전후 질서와 독립운동",1919,1928,"베르사유 체제와 국제연맹이 출범했고, 식민지와 반식민지에서도 민족운동이 확산됐다.","3·1 운동, 대한민국 임시 정부, 봉오동·청산리 전투, 신간회의 시기와 성격을 가려 본다.","3·1 운동·임시 정부·신간회"],
    ["interwar2",9,"1929~1938년 · 대공황과 침략",1929,1938,"대공황에 대응한 정책이 여러 나라에서 달랐다. 일본의 만주 침략과 중일 전쟁, 유럽의 파시즘이 비슷한 시기에 전개됐다.","광주 학생 항일 운동, 한인 애국단 의거, 조선 의용대 결성은 참여 주체와 활동 무대가 서로 다르다.","대공황·한인 애국단·조선 의용대"],
    ["ww2",9,"1939~1945년 · 제2차 세계 대전과 광복",1939,1945,"전쟁이 유럽·아시아·태평양으로 확대되었고, 홀로코스트와 민간인의 대규모 피해가 발생했다.","한국광복군이 창설되었고, 카이로 선언은 한국 독립을 언급했다. 1945년 8월 광복을 맞았다.","광복군·카이로 선언·광복"],
    ["cold1",10,"1945년 해방 이후~1953년 · 분단과 전쟁",1945,1953,"국제연합이 출범했으며 미국과 소련의 대립이 본격화됐다. 아시아·아프리카 등지에서는 식민 지배에서 벗어나는 움직임이 이어졌다.","광복 이후 38도선 분할 점령, 1948년 남북 정부 수립, 1950년 전쟁 발발과 1953년 정전 협정을 연결해 읽는다.","분할 점령·정부 수립·정전 협정"],
    ["cold2",10,"1954~1972년 · 탈식민화와 경제 개발",1954,1972,"반둥 회의와 아프리카 국가들의 독립, 냉전 속 우주 경쟁이 같은 시기에 전개됐다.","4·19 혁명, 5·16 군사 정변, 수출 중심 경제 개발, 1972년 7·4 남북 공동 성명과 유신 체제를 구별한다.","반둥 회의·4·19 혁명·7·4 공동 성명"],
    ["cold3",10,"1973~1990년 · 민주화와 냉전 해체",1973,1990,"석유 위기가 산업과 물가에 충격을 줬다. 1989년 베를린 장벽이 열리고 1990년 독일이 통일되면서 유럽 냉전 질서가 해체되는 흐름이 빨라졌다.","부마 민주 항쟁, 5·18 민주화 운동, 6월 민주 항쟁과 대통령 직선제 개헌의 순서를 살핀다.","석유 위기·5·18·6월 민주 항쟁"],
    ["global",11,"1991~2000년 · 세계화와 외환 위기",1991,2000,"소련이 해체됐고 유럽 연합과 세계무역기구가 출범했다. 자본과 상품의 이동이 확대됐다.","1991년 남북한이 유엔에 가입했다. 1997년 외환 위기와 이후의 산업·노동시장 변화는 세계 금융과 국내 경제를 함께 읽는 사례다.","남북한 유엔 가입·외환 위기"],
    ["digital1",11,"2001~2010년 · 디지털 연결과 세계 경제",2001,2010,"인터넷이 대중화되고 생산망이 여러 나라로 분산되었다. 2008년 금융 위기는 국가 간 금융 연결이 낳은 위험을 보여 준다.","초고속 인터넷 보급으로 생활과 경제가 바뀌었다. 2000년 정상회담에 이어 2007년 남북 정상회담이 열렸다.","인터넷·금융 위기·남북 정상회담"],
    ["digital2",11,"2011년~현재 · 기후·디지털·시민사회",2011,9999,"2015년 파리 협정, 코로나19 유행과 세계 공급망의 변화는 국경을 넘는 문제를 보여 준다.","디지털 플랫폼의 확대와 시민 참여 방식의 변화, 한류의 국제적 확산을 여러 종류의 자료로 살펴볼 수 있다.","파리 협정·공급망·시민 참여"]
  ];

  window.HISTORY_PERIODS = periods.map(([id, era, name, from, to, world, korea, clue]) => ({id, era, name, from, to, world, korea, clue}));

  const archaeologyKorea = ["국사편찬위원회 · 선사시대 유적과 유물", "https://contents.history.go.kr/front/kc/main.do?levelid=kc_r300505"];
  const earlyKorea = ["국사편찬위원회 · 선사 문화와 국가 형성", "https://contents.history.go.kr/front/ta/view.do?levelId=ta_h71_0030"];
  const kingdomsKorea = ["국사편찬위원회 · 삼국의 성립", "https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_h71_0040_0010_0020_0020"];
  const modernKorea = ["국사편찬위원회 · 근대 한국사 사료", "https://contents.history.go.kr/mobile/hm/list.do?levelId=hm_120&periodCode=hm_age_70&typeCode=hm_ty_010"];
  const contemporaryKorea = ["국사편찬위원회 · 현대 한국사 사료", "https://contents.history.go.kr/front/hm/list.do?periodCode=hm_age_80"];
  const sources = {
    paleo: [
      ["스미스소니언 인류기원 프로그램 · 라에톨리 발자국", "https://humanorigins.si.edu/evidence/behavior/footprints/laetoli-footprint-trails"],
      archaeologyKorea
    ],
    neo: [
      ["유네스코 · 괴베클리 테페의 선토기 신석기 유적", "https://whc.unesco.org/en/list/1572"],
      archaeologyKorea
    ],
    cities: [
      ["유네스코 · 우루크와 메소포타미아의 고대 도시", "https://whc.unesco.org/en/list/1481/"],
      ["유네스코 · 중국 량주 고성 유적", "https://whc.unesco.org/en/list/1592"],
      earlyKorea
    ],
    bronze: [
      ["유네스코 · 모헨조다로 유적", "https://whc.unesco.org/en/list/138/"],
      ["메트로폴리탄 미술관 · 중국 고대 예술과 상 왕조", "https://resources.metmuseum.org/resources/metpublications/pdf/The_Arts_of_Ancient_China_The_Metropolitan_Museum_of_Art_Bulletin_v_32_no_2_1973_1974.pdf"],
      earlyKorea
    ],
    states: [
      ["메트로폴리탄 미술관 · 중국 왕조 연표", "https://www.metmuseum.org/ru/toah/hd/chem/hd_chem.htm"],
      earlyKorea
    ],
    bce5: [
      ["유네스코 · 아테네 아크로폴리스", "https://whc.unesco.org/en/list/404/"],
      ["메트로폴리탄 미술관 · 아케메네스 페르시아 제국", "https://www.metmuseum.org/essays/the-achaemenid-persian-empire-550-330-b-c"],
      earlyKorea
    ],
    bce3: [
      ["유네스코 · 진시황릉과 통일 진", "https://whc.unesco.org/en/list/441"],
      ["유네스코 · 룸비니 아소카 석주", "https://whc.unesco.org/en/list/666/"],
      earlyKorea
    ],
    bce2: [
      ["유네스코 실크로드 · 장건과 교역로", "https://en.unesco.org/silkroad/sites/default/files/knowledge-bank-article/the%20opening%20of%20the%20silk%20route.pdf"],
      ["메트로폴리탄 미술관 · 로마 공화정과 포에니 전쟁", "https://www.metmuseum.org/pt/toah/ht/04/eust.html"],
      earlyKorea
    ],
    bce1: [
      ["메트로폴리탄 미술관 · 아우구스투스 초상과 제정", "https://www.metmuseum.org/art/collection/search/247993"],
      kingdomsKorea
    ],
    c1: [
      ["유네스코 · 폼페이와 헤르쿨라네움", "https://whc.unesco.org/en/list/829/"],
      kingdomsKorea
    ],
    c2: [
      ["메트로폴리탄 미술관 · 로마와 아시아의 교역", "https://www.metmuseum.org/essays/trade-between-the-romans-and-the-empires-of-asia"],
      kingdomsKorea
    ],
    c3: [
      ["메트로폴리탄 미술관 · 악숨 문명의 성립과 교역", "https://www.metmuseum.org/ko/essays/foundations-of-aksumite-civilization-and-its-christian-legacy-1st-7th-century"],
      kingdomsKorea
    ],
    c4: [
      ["메트로폴리탄 미술관 · 고대 후기 동지중해 연표", "https://www.metmuseum.org/toah/ht/05/wae.html"],
      ["국사편찬위원회 · 소수림왕과 태학", "https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_10&levelId=kc_o100450"]
    ],
    c5: [
      ["유네스코 · 아잔타 석굴", "https://whc.unesco.org/en/list/242"],
      ["유네스코 · 고구려 고분군", "https://whc.unesco.org/en/list/1091/"],
      ["유네스코 · 백제역사유적지구", "https://whc.unesco.org/en/list/1477"]
    ],
    c6: [
      ["메트로폴리탄 미술관 · 200~750년 중국사와 예술", "https://www.metmuseum.org/met-publications/china-dawn-of-a-golden-age-200-750-ad"],
      ["국사편찬위원회 · 신라 진흥왕", "https://contents.history.go.kr/front/kc/printViewPopup.do?levelId=kc_n101750"]
    ],
    c7: [
      ["메트로폴리탄 미술관 · 이슬람 초기의 역사", "https://resources.metmuseum.org/resources/metpublications/pdf/A_Handbook_of_Mohammedan_Decorative_Arts.pdf"],
      ["국사편찬위원회 · 발해의 성장", "https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_h51_0040_0020_0010"]
    ],
    c8: [
      ["유네스코 · 석굴암과 불국사", "https://whc.unesco.org/en/list/736/"],
      ["유네스코 실크로드 · 아바스와 당의 해상 교류", "https://en.unesco.org/silkroad/sites/default/files/knowledge-bank-article/world_maps_compiled_in_aid.pdf"]
    ],
    c9: [
      ["유네스코 · 아바스 왕조의 사마라 유적", "https://whc.unesco.org/en/list/276"],
      ["국사편찬위원회 · 청해진", "https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_10&levelId=kc_r101460"]
    ],
    c10: [
      ["메트로폴리탄 미술관 · 중국 왕조 연표", "https://www.metmuseum.org/ru/toah/hd/chem/hd_chem.htm"],
      ["국사편찬위원회 · 한국사연대기", "https://contents.history.go.kr/front/kc/main.do"],
      ["유네스코 · 고려의 수도 개성 유적", "https://whc.unesco.org/en/list/1278/"]
    ],
    c11: [
      ["국사편찬위원회 · 귀주 대첩", "https://contents.history.go.kr/eh_kk/toc/ga.html"],
      ["유네스코 · 고려의 수도 개성 유적", "https://whc.unesco.org/en/list/1278/"]
    ],
    c12: [
      ["유네스코 · 캄보디아 앙코르", "https://whc.unesco.org/en/list/668/"],
      ["국사편찬위원회 · 무신정변 사료", "https://contents.history.go.kr/front/hm/view.do?levelId=hm_050_0010"]
    ],
    c13: [
      ["메트로폴리탄 미술관 · 몽골 제국과 교역", "https://www.metmuseum.org/pt/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-seven/chapter-one/trade-and-travel"],
      ["유네스코 · 해인사 장경판전과 팔만대장경", "https://whc.unesco.org/en/list/737"]
    ],
    c14: [
      ["미국 의회도서관 · 고지도에 나타난 말리와 만사 무사", "https://blogs.loc.gov/maps/2026/05/the-elusive-delta-of-the-niger-river/"],
      ["유네스코 세계기록유산 · 직지", "https://www.unesco.org/en/memory-world/baegun-hwasang-chorok-buljo-jikji-simche-yojeol-volii-second-volume-anthology-great-buddhist-priests"],
      ["국사편찬위원회 · 한국사연대기", "https://contents.history.go.kr/front/kc/main.do"]
    ],
    c15: [
      ["미국 의회도서관 · 구텐베르크 성서", "https://wwws.loc.gov/exhibits/bibles/interactives/gutenberg/index.html"],
      ["유네스코 세계기록유산 · 훈민정음 해례본", "https://www.unesco.org/en/memory-world/hunminjeongum-manuscript?hub=1081"],
      ["국사편찬위원회 · 한국사연대기", "https://contents.history.go.kr/front/kc/main.do"]
    ],
    c16: [
      ["미국 의회도서관 · 1492년 이후 대서양 교류", "https://wwws.loc.gov/exhibits/1492/"],
      ["국사편찬위원회 · 한국사연대기", "https://contents.history.go.kr/front/kc/main.do"]
    ],
    c17a: [
      ["유네스코 · 타지마할", "https://whc.unesco.org/en/list/252/"],
      ["국사편찬위원회 · 경기도 대동법 시행 과정", "https://contents.history.go.kr/front/nh/view.do?levelId=nh_030_0060_0010_0010_0030"]
    ],
    c17b: [
      ["영국 의회 · 1689년 권리장전", "https://www.parliament.uk/about/living-heritage/evolutionofparliament/parliamentaryauthority/revolution/collections1/collections-glorious-revolution/billofrights/"],
      ["국사편찬위원회 · 숙종 시기의 환국", "https://contents.history.go.kr/mobile/tg/view.do?levelId=tg_003_2980&pageUnit=10"]
    ],
    c18a: [
      ["스미스소니언 학습 자료 · 대서양 노예무역", "https://learninglab.si.edu/collections/HGq51RuAjkEkbTkU"],
      ["국사편찬위원회 · 균역사목", "https://contents.history.go.kr/front/hm/view.do?levelId=hm_102_0070"]
    ],
    c18b: [
      ["미국 의회도서관 · 독립선언과 프랑스의 권리선언", "https://www.loc.gov/exhibits/creating-the-united-states/declaration-legacy.html"],
      ["미국 국무부 역사국 · 아이티 혁명", "https://history.state.gov/milestones/1784-1800/haitian-rev"],
      ["유네스코 · 수원 화성", "https://whc.unesco.org/en/list/817/"]
    ],
    c19a: [
      ["미국 국무부 역사국 · 아이티 혁명과 독립", "https://history.state.gov/milestones/1784-1800/haitian-rev"],
      ["국사편찬위원회 · 홍경래의 난", "https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_i306300"]
    ],
    c19b: [
      ["유네스코 · 영국 솔테어 산업 마을", "https://whc.unesco.org/en/list/1028"],
      ["국사편찬위원회 · 흥선 대원군의 집권과 개혁", "https://contents.history.go.kr/front/ta/print.do?levelId=ta_h71_0040_0050_0020_0010&whereStr="]
    ],
    c19c: [
      ["국사편찬위원회 · 갑오개혁의 신분제·사회 관습 개혁안", "https://contents.history.go.kr/mobile/hm/view.do?levelId=hm_133_0010"],
      modernKorea
    ],
    c20a: [
      ["미국 국무부 역사국 · 신해혁명", "https://history.state.gov/milestones/1899-1913/chinese-rev"],
      modernKorea
    ],
    ww1: [
      ["영국 제국전쟁박물관 · 제1차 세계 대전의 병력과 동원", "https://memorials.iwm.org.uk/memorial/47943"],
      modernKorea
    ],
    interwar1: [
      ["미국 국무부 역사국 · 파리 강화회의 문서", "https://history.state.gov/historicaldocuments/frus1919Parisv03/d7"],
      ["국사편찬위원회 · 대한민국 임시 헌법", "https://contents.history.go.kr/front/hm/view.do?levelId=hm_123_0100"]
    ],
    interwar2: [
      ["미국 연방준비제도 · 대공황", "https://www.federalreservehistory.org/time-period/great-depression"],
      ["국사편찬위원회 · 조선 의용대 성립 선언 등", "https://contents.history.go.kr/mobile/hm/list.do?levelId=hm_120&periodCode=hm_age_70&typeCode=hm_ty_010"]
    ],
    ww2: [
      ["미국 홀로코스트기념박물관 · 홀로코스트 해설", "https://encyclopedia.ushmm.org/content/en/article/introduction-to-the-holocaust"],
      ["미국 국무부 역사국 · 카이로 선언과 한국 독립 문구", "https://history.state.gov/historicaldocuments/frus1945Berlinv01/d606"],
      modernKorea
    ],
    cold1: [
      ["미국 국무부 역사국 · 국제연합의 창설", "https://history.state.gov/milestones/1937-1945/un"],
      ["미국 국립문서기록관리청 · 한국전쟁 정전협정 원문", "https://www.archives.gov/milestone-documents/armistice-agreement-restoration-south-korean-state"],
      contemporaryKorea
    ],
    cold2: [
      ["미국 국무부 역사국 · 반둥 회의", "https://history.state.gov/milestones/1953-1960/bandung-conf"],
      contemporaryKorea
    ],
    cold3: [
      ["미국 국무부 역사국 · 동유럽과 베를린 장벽", "https://history.state.gov/milestones/1989-1992/fall-of-communism"],
      ["국사편찬위원회 · 민주화 운동 관련 사료", "https://contents.history.go.kr/front/hm/list.do?levelId=hm_144&periodCode=hm_age_80&typeCode=hm_ty_010"]
    ],
    global: [
      ["유엔 법률연감 · 1991년 회원국 가입", "https://legal.un.org/unjuridicalyearbook/pdfs/english/volumes/1991.pdf"],
      ["국가기록원 · 1997년 외환 위기", "https://theme.archives.go.kr/next/govpo/detail.do?policySeq=322"]
    ],
    digital1: [
      ["미국 연방준비제도 · 세계 금융 위기와 대침체", "https://www.federalreservehistory.org/essays/great-recession-and-its-aftermath"],
      ["국가기록원 · 기록으로 보는 남북회담", "https://theme.archives.go.kr/next/unikorea/outline/outline01.do"]
    ],
    digital2: [
      ["유엔기후변화협약 · 파리 협정", "https://unfccc.int/process-and-meetings/the-paris-agreement"],
      ["세계보건기구 · 코로나19 세계적 유행", "https://www.who.int/europe/emergencies/situations/covid-19"],
      ["빅토리아 앤드 앨버트 박물관 · 한류 전시", "https://www.vam.ac.uk/articles/hallyu-the-korean-wave-about-the-exhibition"]
    ]
  };
  window.PERIOD_SOURCES = Object.fromEntries(
    Object.entries(sources).map(([id, citations]) => [id, citations.map(([label, url]) => ({label, url}))])
  );
})();
