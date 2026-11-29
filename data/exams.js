(() => {
  const kice2027 = "https://cdn2.kice.re.kr/27dae-suneung/27DaeSuneung_";
  const kiceRelease = "https://cdn2.kice.re.kr/imsi/27dae-suneung/index.html";
  const ebs2026 = "https://www.ebsi.co.kr/ebs/xip/xipa/retrieveSCVMainInfo.ebs?irecord=202511133&targetCd=D300";
  const ebsFile2026 = "https://wdown.ebsi.co.kr/W61001/01exam/20251113/go3/";
  const hanArchive = "https://www.historyexam.go.kr/pst/list.do?bbs=dat&netfunnel=";
  const hanPost = id => "https://www.historyexam.go.kr/pst/view.do?bbs=dat&pst_sno=" + id;
  const tourArchive = "https://www.q-net.or.kr/cst003.do?gId=40&gSite=L&id=cst00309";
  const tourPost = id => "https://www.q-net.or.kr/cst003.do?artlSeq=" + id + "&boardId=Q004&gId=40&gSite=L&id=cst00302";
  const civilArchive = "https://gongmuwon.gosi.kr/oprut/EvmArChcPrblmCransTestInqLst.do";
  const civilPost = id => "https://gongmuwon.gosi.kr/oprut/EvmArPrblmCransGdDtl.do?bbsId=BBSMSTR_000000000138&pstId=" + id;
  const index = pairs => pairs.map(([number,label]) => ({number,label}));
  const csat = {
    group:"csat", title:"대학수학능력시험", issuer:"한국교육과정평가원"
  };
  const han = {
    group:"han", title:"한국사능력검정시험", issuer:"국사편찬위원회", subject:"한국사",
    archiveUrl:hanArchive, questionLabel:"문제지·정답표 게시글", note:"게시글에서 시험지와 정답표를 각각 내려받을 수 있습니다."
  };
  const tour = {
    group:"tour", title:"국내여행안내사", issuer:"한국산업인력공단 Q-Net", subject:"국사",
    archiveUrl:tourArchive, questionLabel:"문제지 게시글", answerLabel:"최종정답 게시글",
    note:"필기 전체 문제지에서 국사 영역을 확인하세요. A형·B형이 함께 제공될 경우 문제지와 답안의 책형을 맞춰 보세요."
  };
  const civil = {
    group:"civil", title:"공무원 공개경쟁채용 필기", issuer:"인사혁신처 국가공무원 채용시스템", subject:"한국사",
    archiveUrl:civilArchive, questionLabel:"문제지 게시글", answerLabel:"최종정답 게시글",
    note:"공식 게시글의 시험문제 첨부에서 한국사를 선택하세요. 최종정답도 문제지와 같은 책형으로 확인하세요."
  };

  window.EXAM_ARCHIVE = [
    {...csat, id:"csat-2027-ko", year:2026, session:"2027학년도", subject:"한국사",
      questionUrl:kice2027+"41.pdf", answerUrl:kice2027+"41a.pdf", archiveUrl:kiceRelease,
      note:"2026년 11월 시행. 공식 공개본이며, 정답표에서 문제지의 홀수형·짝수형을 구분해 확인하세요.",
      topics:index([[3,"고려의 대외 항쟁"],[4,"이성계와 위화도 회군"],[6,"대동법의 시행과 확대"]])},
    {...csat, id:"csat-2027-world", year:2026, session:"2027학년도", subject:"세계사",
      questionUrl:kice2027+"42_6.pdf", answerUrl:kice2027+"42_6a.pdf", archiveUrl:kiceRelease,
      note:"2026년 11월 시행. 사회탐구 세계사 문제와 정답표를 확인할 수 있습니다.",
      topics:index([[4,"사산 왕조 페르시아와 로마의 관계"],[5,"쿠샨 왕조에서 이어진 대승 불교"],[7,"오스만과 유럽·티무르의 충돌"]])},
    {...csat, id:"csat-2026-ko", year:2025, session:"2026학년도", subject:"한국사",
      questionUrl:ebsFile2026+"s_his_2_mun_6A8RX3W6.pdf", answerUrl:ebsFile2026+"his_main_hsj_13AS7CD6.pdf", archiveUrl:ebs2026,
      answerLabel:"EBS 정답·해설",
      note:"2025년 11월 시행. EBSi가 제공하는 평가원 원본 짝수형 문제지와 EBSi 정답·해설입니다.",
      topics:index([[1,"석장리 유적과 구석기의 생활"],[2,"발해 문왕대의 국가와 제도"],[4,"공민왕의 반원 정책"],[7,"임오군란과 갑신정변 사이의 사건"],[13,"대한민국 임시 정부의 활동"]])},
    {...csat, id:"csat-2026-world", year:2025, session:"2026학년도", subject:"세계사",
      questionUrl:"https://search1.daumcdn.net/search/suneung_2026/2026_5_A_0.pdf", archiveUrl:ebs2026,
      questionLabel:"사회탐구 원문 문제·정답 PDF",
      note:"2025년 11월 시행. 다음에서 제공하는 평가원 원본 사회탐구 합본에서 ‘세계사’ 문제지와 정답표를 확인하세요.",
      topics:index([[1,"나일강 유역의 이집트 문명"],[2,"요의 삼채와 중원 문화 교류"],[3,"로마와 카르타고의 포에니 전쟁"]])},
    {...han, id:"han-81", year:2026, session:"제81회 심화", questionUrl:hanArchive,
      questionLabel:"시험 자료실", note:"시험 자료실의 ‘제81회 심화 문제지 및 정답표’ 행에서 두 파일을 확인하세요."},
    {...han, id:"han-80", year:2026, session:"제80회 심화", questionUrl:hanPost(1000030154)},
    {...han, id:"han-79", year:2026, session:"제79회 심화", questionUrl:hanPost(1000030131)},
    {...han, id:"han-78", year:2026, session:"제78회 심화", questionUrl:hanPost(1000030119)},
    {...han, id:"han-77-basic", year:2026, session:"제77회 기본", questionUrl:hanPost(1000030109)},
    {...tour, id:"tour-2023", year:2023, session:"2023년 1차", questionUrl:tourPost(5212467), answerUrl:tourPost(5212583),
      topics:index([[3,"고구려 천리장성"],[5,"백제 성왕의 사비 천도와 침류왕의 불교 공인"],[7,"발해의 건국과 발전 순서"],[8,"고려 성종과 12목"],[10,"의천과 천태종"]])},
    {...tour, id:"tour-2022", year:2022, session:"2022년 1차", questionUrl:tourPost(5211161), answerUrl:tourPost(5211574),
      topics:index([[1,"단군 신화에 나타난 관념"],[2,"신라 유산의 제작 순서"],[8,"조광조와 현량과"],[13,"대한제국 광무개혁"]])},
    {...tour, id:"tour-2021", year:2021, session:"2021년 1차", questionUrl:tourPost(5209209), answerUrl:tourPost(5209313)},
    {...tour, id:"tour-2020", year:2020, session:"2020년 1차", questionUrl:tourPost(5207851), answerUrl:tourPost(5208146)},
    {...civil, id:"civil-2026-national", year:2026, session:"2026년 국가직 9급", questionUrl:civilPost(5986), answerUrl:civilPost(5993),
      topics:index([[1,"신석기의 농경과 정착"],[2,"백제 성왕과 사비 천도"]])},
    {...civil, id:"civil-2026-local", year:2026, session:"2026년 지방직 9급", questionUrl:civilPost(6010), answerUrl:civilPost(6011),
      topics:index([[1,"경주 호우명 그릇"],[2,"신라 법흥왕과 병부 설치"]])},
    {...civil, id:"civil-2023-national", year:2023, session:"2023년 국가직 9급", questionUrl:civilPost(4284), answerUrl:civilPost(4285)}
  ];

  window.EXAM_ARCHIVE_SOURCES = [
    {group:"csat", label:"평가원 2027학년도 문제·정답 공개", url:kiceRelease},
    {group:"csat", label:"EBSi 2026학년도 수능 자료", url:ebs2026},
    {group:"han", label:"한능검 시험 자료실", url:hanArchive},
    {group:"tour", label:"Q-Net 국내여행안내사 기출문제", url:tourArchive},
    {group:"tour", label:"Q-Net 국내여행안내사 최종정답", url:"https://www.q-net.or.kr/cst003.do?gId=40&gSite=L&id=cst00310"},
    {group:"civil", label:"국가공무원 채용시스템 선택형 문제·정답", url:civilArchive}
  ];
})();
