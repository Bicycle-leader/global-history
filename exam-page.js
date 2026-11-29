(function examsModule(){
  "use strict";
  window.HistoryExams=({main,esc,link,icon})=>{
    const entries=window.EXAM_ARCHIVE||[];
    const practice=window.EXAM_PRACTICE||[];
    const references=window.EXAM_ARCHIVE_SOURCES||[];
    const papersById=new Map(entries.map(row=>[row.id,row]));
    const groups={
      all:"전체",
      csat:"대학수학능력시험",
      han:"한국사능력검정시험",
      tour:"국내여행안내사",
      civil:"국가직·지방직 9급"
    };
    const tabs={papers:"공식 문제지",practice:"실제 출제 문항 연습"};
    const filter={group:"all",tab:"papers",query:"",year:"all"};
    const answers=new Map();
    const keyFor=(q,i)=>q.id||String(i);
    const normalize=value=>String(value??"").replace(/\s/g,"").toLowerCase();
    const title=r=>r.title||groups[r.group];
    const sessions=()=>[...new Set(entries.map(r=>r.year).filter(Boolean))].sort((a,b)=>b-a);
    const matches=(row,...fields)=>(filter.group==="all"||row.group===filter.group)
      && (filter.year==="all"||Number(filter.year)===Number(row.year||papersById.get(row.examId)?.year||String(row.session).match(/\d{4}/)?.[0]))
      && (!normalize(filter.query)||fields.some(value=>normalize(value).includes(normalize(filter.query))));
    function filterBar(){
      return `<div class="exam-filters">
        <div class="exam-tabs" role="group" aria-label="기출문제 보기 방식">
          ${Object.entries(tabs).map(([k,label])=>`<button data-exam-tab="${k}" aria-pressed="${k===filter.tab}">${label}</button>`).join("")}
        </div>
        <div class="exam-pickers">
          <label class="exam-search" for="exam-query">${icon("search")}<input id="exam-query" type="search" aria-label="기출문제 검색" placeholder="시험명, 회차, 과목, 출제 주제" value="${esc(filter.query)}" autocomplete="off"></label>
          <select id="exam-year" class="selection" aria-label="시행 연도"><option value="all">모든 시행 연도</option>
          ${sessions().map(y=>`<option value="${y}" ${Number(filter.year)===y?"selected":""}>${y}년</option>`).join("")}</select>
        </div>
        <div class="exam-groups" role="group" aria-label="시험 종류">${Object.entries(groups).map(([k,v])=>`<button data-exam-filter="${k}" aria-pressed="${k===filter.group}">${v}</button>`).join("")}</div>
      </div>`;
    }
    function page(){
      return `<article class="wrap subpage exam-page">
        <div class="exam-heading"><div><h1>기출문제</h1><p class="intro">수능 한국사·세계사, 한능검, 국내여행안내사 국사, 국가직·지방직 9급 한국사의 실제 문제지와 정답을 확인하세요.</p></div><span class="exam-emblem" aria-hidden="true">${icon("archive")}</span></div>
        ${filterBar()}<div class="exam-result-shell" id="exam-results"></div>
        ${references.length?`<section class="exam-official"><h2 class="module-title">시험기관 자료실</h2><div class="study-sources">${references.map(s=>link(s.label,s.url)).join("")}</div></section>`:""}
      </article>`;
    }
    function button(label,url,kind){
      return url?link(label,url).replace("<a ",`<a class="${kind}" `):"";
    }
    function paper(row){
      const joint=row.questionUrl&&row.answerUrl===row.questionUrl;
      const topicList=(row.topics||[]).map(t=>`<li><b>${esc(t.number)}번</b> ${esc(t.label)}</li>`).join("");
      const questionLabel=joint?"공식 문제지·정답":row.questionLabel||"공식 문제지";
      return `<article class="exam-card"><div class="exam-card-meta"><span>${esc(groups[row.group])}</span>${row.issuer?`<span>${esc(row.issuer)}</span>`:""}</div>
        <h3>${esc(title(row))}</h3><p class="exam-session">${[row.session,row.subject].filter(Boolean).map(esc).join(" · ")}</p>
        ${row.note?`<p class="exam-note">${esc(row.note)}</p>`:""}
        ${topicList?`<details class="exam-topics"><summary>출제 주제와 문항 번호</summary><ul>${topicList}</ul></details>`:""}
        <div class="exam-card-links">${button(questionLabel,row.questionUrl,"solid")}
          ${!joint?button(row.answerLabel||"공식 정답",row.answerUrl,"outline"):""}
          ${row.archiveUrl&&![row.questionUrl,row.answerUrl].includes(row.archiveUrl)?button("공식 자료실",row.archiveUrl,"outline"):""}
        </div></article>`;
    }
    function question(q,i){
      const key=keyFor(q,i),choice=answers.get(key);
      const original=[q.session,q.subject,q.form,`원문 ${q.number}번`].filter(Boolean).map(esc).join(" · ");
      return `<article class="exam-card exam-question"><div class="exam-card-meta"><span>${esc(groups[q.group])}</span><span>${original}</span></div>
        <h3>${esc(q.topic)}</h3><p class="exam-prompt">${esc(q.prompt)}</p>
        <div class="answers">${q.options.map((a,j)=>`<button data-exam-answer="${j}" data-exam-id="${esc(key)}" ${choice!==undefined?"disabled":""} class="${choice!==undefined&&j===q.answer?"correct":choice===j?"chosen":""}">${j+1}. ${esc(a)}</button>`).join("")}</div>
        ${choice!==undefined?`<div class="answer-note" tabindex="-1" role="status"><b>${choice===q.answer?"정답입니다.":`연습 문제 정답은 ${q.answer+1}번입니다.`}</b><p>${esc(q.why)}</p>${q.originalAnswer?`<p class="small-meta">공식 문제지의 정답 번호 ${esc(q.originalAnswer)}번</p>`:""}</div>`:""}
        <div class="exam-card-links">${button(`원문 ${q.number}번 확인`,q.questionUrl,"outline")}${q.answerUrl&&q.answerUrl!==q.questionUrl?button("공식 정답",q.answerUrl,"outline"):""}${choice!==undefined?`<button class="soft" data-exam-retry="${esc(key)}">다시 풀기</button>`:""}</div>
      </article>`;
    }
    function render(focusKey){
      const host=main.querySelector("#exam-results");
      if(!host)return;
      const isPractice=filter.tab==="practice";
      const cardList=isPractice?practice.map((q,i)=>({q,i})).filter(({q})=>matches(q,groups[q.group],q.session,q.subject,q.topic,q.prompt)).map(({q,i})=>question(q,i)):
        entries.filter(row=>matches(row,groups[row.group],title(row),row.session,row.subject,row.issuer,...(row.topics||[]).map(x=>x.label))).map(paper);
      const hasAny=isPractice?practice.some(r=>filter.group==="all"||r.group===filter.group):entries.some(r=>filter.group==="all"||r.group===filter.group);
      const empty=!hasAny&&isPractice?`<div class="empty"><p>이 시험은 공식 문제지에서 출제 문항을 확인할 수 있습니다.</p><button class="outline" data-exam-tab="papers">공식 문제지 보기</button></div>`:`<div class="empty"><p>조건에 맞는 자료가 없습니다. 시험이나 연도를 바꾸어 보세요.</p></div>`;
      host.innerHTML=`<div class="exam-results-head"><div><h2>${isPractice?"출제 문항을 다시 풀어보기":"회차별 공식 문제지"}</h2><p>${isPractice?"실제 시험의 문항 번호와 출제 개념을 표시했습니다. 질문과 선택지는 연습용으로 재구성했습니다.":"각 시험 시행기관이 공개한 문제지와 정답으로 연결됩니다. 문제지와 정답이 같은 게시물에 있는 경우 첨부파일에서 각각 열 수 있습니다."}</p></div><span role="status" class="exam-result-count">${cardList.length}${isPractice?"문항":"건"}</span></div>
        ${cardList.length?`<div class="exam-grid ${isPractice?"exam-practice":""}">${cardList.join("")}</div>`:empty}`;
      main.querySelectorAll(".exam-tabs button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.examTab===filter.tab)));
      main.querySelectorAll("[data-exam-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.examFilter===filter.group)));
      if(focusKey!==undefined){
        const item=[...host.querySelectorAll("[data-exam-id]")].find(b=>b.dataset.examId===focusKey);
        const card=item?.closest(".exam-question");
        (card?.querySelector(".answer-note")||item)?.focus({preventScroll:true});
      }
    }
    main.addEventListener("input",event=>{
      if(event.target.id==="exam-query"){filter.query=event.target.value;render()}
    });
    main.addEventListener("change",event=>{
      if(event.target.id==="exam-year"){filter.year=event.target.value;render()}
    });
    main.addEventListener("click",event=>{
      const b=event.target.closest("button");
      if(!b)return;
      const d=b.dataset;
      if(d.examTab){filter.tab=d.examTab;render();main.querySelector('.exam-tabs [aria-pressed="true"]')?.focus({preventScroll:true});return}
      if(d.examFilter){filter.group=d.examFilter;render();return}
      if(d.examAnswer!==undefined){
        answers.set(d.examId,Number(d.examAnswer));render(d.examId);return;
      }
      if(d.examRetry){answers.delete(d.examRetry);render(d.examRetry)}
    });
    return {page,mount:render,setGroup:group=>{
      filter.group=Object.hasOwn(groups,group)?group:"all";
      filter.tab="papers";filter.year="all";filter.query="";
    }};
  };
})();
