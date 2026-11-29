(() => {
  const kice = "https://cdn2.kice.re.kr/27dae-suneung/27DaeSuneung_";
  const han80 = "https://www.historyexam.go.kr/pst/view.do?bbs=dat&pst_sno=1000030154";
  const tour = id => "https://www.q-net.or.kr/cst003.do?artlSeq=" + id + "&boardId=Q004&gId=40&gSite=L&id=cst00302";
  const civil = id => "https://gongmuwon.gosi.kr/oprut/EvmArPrblmCransGdDtl.do?bbsId=BBSMSTR_000000000138&pstId=" + id;

  const csatKorea = {examId:"csat-2027-ko", group:"csat", session:"2027학년도", subject:"한국사", form:"홀수형", questionUrl:kice+"41.pdf", answerUrl:kice+"41a.pdf"};
  const csatWorld = {examId:"csat-2027-world", group:"csat", session:"2027학년도", subject:"세계사", questionUrl:kice+"42_6.pdf", answerUrl:kice+"42_6a.pdf"};
  const han = {examId:"han-80", group:"han", session:"제80회 심화", subject:"한국사", questionUrl:han80, answerUrl:han80};
  const tour22 = {examId:"tour-2022", group:"tour", session:"2022년 1차", subject:"국사", form:"A형", questionUrl:tour(5211161), answerUrl:tour(5211574)};
  const tour23 = {examId:"tour-2023", group:"tour", session:"2023년 1차", subject:"국사", form:"A형", questionUrl:tour(5212467), answerUrl:tour(5212583)};
  const national = {examId:"civil-2026-national", group:"civil", session:"2026년 국가직 9급", subject:"한국사", questionUrl:civil(5986), answerUrl:civil(5993)};
  const local = {examId:"civil-2026-local", group:"civil", session:"2026년 지방직 9급", subject:"한국사", form:"D형", questionUrl:civil(6010), answerUrl:civil(6011)};

  window.EXAM_PRACTICE = [
    {
      ...csatKorea, number:3, originalAnswer:4, topic:"고려와 거란의 전쟁",
      prompt:"발해를 무너뜨린 나라와 고려가 충돌했습니다. 강감찬이 귀주에서 격파한 군대는 어느 나라 소속이었나요?",
      options:["후진", "거란(요)", "여진(금)", "몽골(원)"], answer:1,
      why:"거란이 세운 요는 926년 발해를 멸망시켰습니다. 고려는 거란의 침입에 맞섰고, 강감찬은 1019년 귀주에서 크게 승리했습니다."
    },
    {
      ...csatKorea, number:4, originalAnswer:1, topic:"위화도 회군과 조선 건국",
      prompt:"요동으로 향하던 군대를 위화도에서 돌려 개경으로 돌아온 고려 말 장군은 이후 새 왕조를 열었습니다. 그 장군은 누구였나요?",
      options:["최영", "정도전", "이방원", "이성계"], answer:3,
      why:"이성계는 1388년 위화도에서 회군한 뒤 군사·정치의 주도권을 잡았고, 1392년 조선을 세워 태조가 됐습니다."
    },
    {
      ...csatKorea, number:17, originalAnswer:3, topic:"6월 민주 항쟁과 헌법 개정",
      prompt:"1987년 시민들은 대통령을 직접 뽑을 권리를 요구했습니다. 그해 개정된 헌법에 반영된 선출 방식은 무엇인가요?",
      options:["선거인단이 대통령을 대신 선출한다", "유권자의 직접 투표로 대통령을 선출한다", "국회가 국무총리와 대통령을 함께 지명한다", "지방의회 의원들이 대통령을 선출한다"], answer:1,
      why:"6월 민주 항쟁의 요구를 수용한 6·29 민주화 선언 이후 헌법이 개정됐고, 대통령 직접 선거가 이루어졌습니다."
    },
    {
      ...csatWorld, number:1, originalAnswer:1, topic:"메소포타미아와 지구라트",
      prompt:"쐐기 문자로 점토판에 기록을 남기고 계단식 신전 지구라트를 올린 문명권은 어디인가요?",
      options:["나일강 하류", "인더스강 유역", "티그리스·유프라테스강 유역", "황허강 중하류"], answer:2,
      why:"쐐기 문자와 지구라트는 티그리스강과 유프라테스강 사이에서 성장한 메소포타미아 도시 문명의 단서입니다."
    },
    {
      ...csatWorld, number:3, originalAnswer:4, topic:"무로마치 막부와 센고쿠 시대",
      prompt:"교토의 북조와 요시노의 남조가 대립하던 무렵, 아시카가 가문은 교토를 중심으로 어느 막부를 열었나요?",
      options:["무로마치 막부", "가마쿠라 막부", "에도 막부", "오다·도요토미 정권"], answer:0,
      why:"아시카가 다카우지는 무로마치 막부를 열었습니다. 남북조 통일 뒤에도 권력 다툼이 이어졌고, 오닌의 난 이후 센고쿠 시대가 전개됐습니다."
    },
    {
      ...csatWorld, number:5, originalAnswer:4, topic:"쿠샨 왕조와 간다라 불교 미술",
      prompt:"쿠샨 왕조 시대, 불상이 서아시아와 지중해 미술의 영향을 받아 그리스풍 옷 주름을 띤 모습으로 제작된 지역 양식은 무엇인가요?",
      options:["마투라 양식", "굽타 시대 사르나트 양식", "송대 산수화", "간다라 양식"], answer:3,
      why:"간다라 불상에는 헬레니즘과 로마 미술에서 영향을 받은 옷 주름과 인체 표현이 나타납니다. 같은 시기 마투라에서 발전한 불상 양식과 함께 비교할 수 있습니다."
    },
    {
      ...han, number:2, originalAnswer:2, topic:"고구려의 혼인 풍습",
      prompt:"신랑이 신부 집 뒤쪽에 마련한 별채에서 일정 기간 함께 지냈습니다. 고구려의 이 혼인 풍습을 무엇이라 하나요?",
      options:["민며느리제", "골품제", "서옥제", "형사취수제"], answer:2,
      why:"서옥은 사위를 맞아 지내게 한 별채입니다. 민며느리제는 어린 여성이 신랑 집에서 자라 결혼하는 옥저의 풍습으로 전해집니다."
    },
    {
      ...han, number:3, originalAnswer:4, topic:"백제 익산 미륵사지 석탑",
      prompt:"익산에서 백제 사리 봉영기가 발견된 석탑을 답사하려면 어느 곳으로 가야 하나요?",
      options:["미륵사지 석탑", "부여 정림사지 오층석탑", "감은사지 동·서 삼층석탑", "경천사지 십층석탑"], answer:0,
      why:"익산 미륵사지 석탑을 해체·수리하는 과정에서 발견된 사리 봉영기에는 639년 사리를 봉안한 내용이 담겼습니다."
    },
    {
      ...han, number:24, originalAnswer:5, topic:"태종과 창덕궁",
      prompt:"동궐도 속 궁궐 중 정조 때 규장각을 둔 주합루가 남아 있는 곳입니다. 태종이 1405년에 세운 이 궁궐은 어디인가요?",
      options:["경복궁", "덕수궁", "경희궁", "창덕궁"], answer:3,
      why:"태종이 1405년 창덕궁을 창건했습니다. 임진왜란 뒤 복구된 창덕궁은 조선 후기 국왕의 중요한 거처가 됐고, 정조는 후원에 주합루를 세웠습니다."
    },
    {
      ...tour22, number:2, originalAnswer:1, topic:"경주 문화유산과 첨성대의 연대",
      prompt:"통일 신라 유산이 많은 경주에서 삼국 통일 이전 선덕여왕 때 조성된 유산을 골라보세요.",
      options:["석굴암", "첨성대", "다보탑", "동궁과 월지"], answer:1,
      why:"첨성대는 신라 선덕여왕 재위기인 7세기 중엽에 세워졌습니다. 동궁과 월지는 신라가 삼국을 통합해 가던 674년 무렵에 마련됐습니다."
    },
    {
      ...tour23, number:7, originalAnswer:3, topic:"발해의 건국에서 전성기까지",
      prompt:"대조영의 왕국이 세워진 뒤, 장문휴의 등주 공격과 '해동성국'이라는 칭호는 어떤 순서로 이어졌나요?",
      options:["해동성국 칭호 → 건국 → 등주 공격", "등주 공격 → 해동성국 칭호 → 건국", "건국 → 등주 공격 → 해동성국 칭호", "건국 → 해동성국 칭호 → 등주 공격"], answer:2,
      why:"발해는 698년 대조영이 세웠고, 732년 무왕 때 장문휴가 당의 등주를 공격했습니다. 원문에는 이후 문왕의 대흥 연호와 전성기의 해동성국 칭호까지 들어 있습니다."
    },
    {
      ...tour23, number:12, originalAnswer:3, topic:"정약용의 거중기와 수원 화성",
      prompt:"수원 화성을 쌓는 현장에서 무거운 돌을 도르래로 들어 올려 공사를 도운 장치는 무엇인가요?",
      options:["거중기", "자격루", "측우기", "거북선"], answer:0,
      why:"정약용은 도르래 원리를 이용하는 거중기를 설계했습니다. 거중기는 정조 때 수원 화성을 지으면서 무거운 자재를 옮기는 데 쓰였습니다."
    },
    {
      ...national, number:2, originalAnswer:1, topic:"백제 성왕의 사비 천도",
      prompt:"백제 성왕은 웅진 시대를 마치고 수도를 옮겼습니다. 그가 국호를 남부여로 바꾸던 때의 새 수도는 어디였나요?",
      options:["한성", "익산", "사비", "상경"], answer:2,
      why:"성왕은 538년 웅진에서 사비로 천도하고 남부여라는 국호를 사용했습니다. 사비는 오늘날의 충남 부여입니다."
    },
    {
      ...local, number:1, originalAnswer:4, topic:"경주에서 나온 광개토왕 명문",
      prompt:"경주 호우총에서 나온 청동 그릇 밑바닥에는 고구려 광개토왕을 기리는 글이 새겨졌습니다. 이 유물은 어느 나라 사이의 관계를 살펴볼 수 있는 자료인가요?",
      options:["통일 신라와 발해의 사신 교환", "고구려와 신라의 교류", "백제와 왜의 불교 교류", "고려와 송의 해상 무역"], answer:1,
      why:"고구려 광개토왕의 이름이 적힌 그릇이 신라의 경주 무덤에서 발견됐습니다. 두 나라의 관계와 물건의 이동을 연구할 수 있는 자료입니다."
    }
  ];
})();
