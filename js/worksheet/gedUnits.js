// === js/worksheet/gedUnits.js ===
/* =====================================================================
   만능 학습지 — 유형별 문제 엔진 (GED_AREAS / GED_UNITS)
   각 유형(unit) :
     id, tag(시험 문항 번호), area, title, src(출제 근거), coord(좌표 중심 유형 ★)
     concept : [li html...]        fields : [{k,label,min,max}|{k,label,sel:[...]}]
     def : 예제용 기본 조건          rand() : 실전용 무작위 조건
     build(p) : {q, figure?, choices, raw?, layout?, ans, answerTex|answerRaw, sol:[p...]} | {err}
   ===================================================================== */
var GED_AREAS=[
  {k:'C0',title:'좌표 기초 워밍업',desc:'좌표 읽기 · 사분면 · 직선의 그래프'},
  {k:'P', title:'그래프의 핵심 점 찍기',desc:'무리함수 시작점 · 유리함수 점근선 교점 · 이차함수 최대·최소 점'},
  {k:'A', title:'영역 A · 다항식과 복소수',desc:'1번~5번'},
  {k:'B', title:'영역 B · 방정식과 부등식',desc:'6번~9번'},
  {k:'C', title:'영역 C · 도형의 방정식 (좌표평면)',desc:'10번~14번'},
  {k:'D', title:'영역 D · 집합 · 명제 · 함수',desc:'15번~18번'},
  {k:'E', title:'영역 E · 경우의 수',desc:'19번~20번'}
];

/* 40가지 소재를 순열과 조합에 각각 적용한다. */
var GED_COUNT_SCENES=[
['학습 자료','권','국어|수학|영어|과학|사회|역사'],['책','권','동화|역사|과학|수학|시집|여행'],['꽃','송이','장미|국화|튤립|백합|해바라기|코스모스'],['후보','명','가|나|다|라|마|바'],['깃발','개','별|달|해|산|물결|꽃'],
['운동 종목','개','축구|농구|배구|야구|테니스|배드민턴'],['과일','개','사과|배|귤|포도|복숭아|자두'],['동아리','개','독서|음악|미술|과학|사진|요리'],['반찬','가지','김치|나물|두부|달걀|콩|버섯'],['민속놀이','개','윷놀이|제기차기|널뛰기|투호|팽이|연날리기'],
['여행지','곳','바다|산|섬|호수|숲|마을'],['그림 작품','점','바다|산|집|나무|꽃|별'],['방과 후 프로그램','개','독서|미술|음악|요리|체육|과학'],['수학 과목','개','대수|기하|확률|통계|미적분|수학사'],['직업 체험','개','제빵|소방|의료|원예|건축|방송'],
['채소 모종','개','상추|고추|토마토|가지|오이|호박'],['문화 센터 강좌','개','도예|서예|합창|사진|요가|요리'],['토핑','가지','견과|초콜릿|딸기|쿠키|바나나|시리얼'],['잡곡','가지','보리|현미|수수|기장|조|콩'],['수학 과제','개','조사|발표|제작|탐구|토론|보고서'],
['악기','개','피아노|기타|바이올린|북|플루트|나팔'],['노래','곡','봄|여름|가을|겨울|별|바다'],['사진','장','산|강|숲|꽃|새|구름'],['그림엽서','장','바다|산|집|나무|꽃|별'],['색종이','장','빨강|파랑|노랑|초록|보라|주황'],
['문구류','개','연필|지우개|자|풀|가위|공책'],['간식','개','떡|빵|과자|고구마|옥수수|밤'],['음료','개','물|우유|차|주스|두유|식혜'],['화분','개','장미|국화|난초|선인장|허브|백합'],['체험 부스','곳','도예|목공|원예|요리|사진|과학'],
['공연','개','합창|연극|무용|국악|마술|연주'],['운동 도구','개','공|줄넘기|라켓|훌라후프|매트|고깔'],['도서관 행사','개','낭독|전시|퀴즈|강연|토론|체험'],['봉사 활동','개','청소|안내|정리|배달|돌봄|원예'],['요일 카드','장','월요일|화요일|수요일|목요일|금요일|토요일'],
['숫자 카드','장','1|2|3|4|5|6'],['글자 카드','장','가|나|다|라|마|바'],['모양 카드','장','원|삼각형|사각형|별|하트|오각형'],['전시 장소','곳','도서관|학교|공원|회관|미술관|박물관'],['수업 활동','개','읽기|쓰기|계산|토론|발표|만들기']
].map(x=>({name:x[0],unit:x[1],items:x[2].split('|')}));
/* 각 묶음의 여섯 대상은 번호와 함께 보존한다. 저장된 학습지 번호는 바뀌지 않는다. */
GED_COUNT_SCENES.push(...[
 ['이동 수단','개','자동차|버스|기차|자전거|비행기|배'],
 ['동물','마리','강아지|고양이|토끼|곰|새|물고기'],
 ['바다 생물','가지','물고기|게|거북이|문어|조개|불가사리'],
 ['일기 예보의 날씨','가지','맑음|구름|비|눈|바람|번개'],
 ['과일 가게 과일','가지','딸기|바나나|레몬|수박|파인애플|포도'],
 ['곤충','마리','나비|벌|무당벌레|잠자리|개미|애벌레'],
 ['주방 도구','개','냄비|프라이팬|국자|접시|찻잔|주전자'],
 ['입을 옷','벌','셔츠|바지|치마|코트|양말|장갑'],
 ['집 안의 가구','개','의자|책상|침대|소파|서랍장|책장'],
 ['가전제품','개','텔레비전|냉장고|세탁기|선풍기|전등|시계'],
 ['우주에서 볼 수 있는 것','개','태양|달|별|행성|로켓|인공위성'],
 ['캠핑 준비물','개','텐트|랜턴|배낭|물병|나침반|모닥불'],
 ['놀이터 시설','개','미끄럼틀|그네|시소|철봉|모래상자|회전목마'],
 ['생활에서 신는 신발','켤레','운동화|장화|슬리퍼|구두|샌들|등산화'],
 ['마을에서 이용할 시설','곳','병원|우체국|소방서|약국|빵집|도서관'],
 ['자연을 관찰할 때 볼 동물','마리','나비|새|물고기|토끼|개미|무당벌레'],
 ['식사할 때 쓰는 도구','개','숟가락|젓가락|포크|나이프|접시|찻잔'],
 ['교실에서 사용하는 물건','개','칠판|가위|연필|공책|시계|지우개'],
 ['정원에서 키울 식물','가지','장미|튤립|선인장|해바라기|허브|나무'],
 ['하늘에서 볼 수 있는 것','개','태양|달|별|구름|새|비행기']
 ].map(x=>({name:x[0],unit:x[1],items:x[2].split('|'),iconName:'다양한 소재'})));
/* 조합 연습은 별도의 장소·대상 설정을 쓴다. */
var GED_CHOICE_NAMES=[
 '교과서','도서관 도서','꽃다발용 꽃','대표 후보','행사 깃발',
 '체육 활동','과일 바구니의 과일','학교 동아리','급식 반찬','전통 놀이',
 '견학 장소','전시 작품','방과 후 수업','선택 과목','진로 체험',
 '텃밭 모종','평생교육 강좌','아이스크림 토핑','밥에 넣을 잡곡','수행 과제',
 '연주 악기','합창곡','전시 사진','여행 엽서','만들기 색종이',
 '학용품','나눌 간식','마실 음료','식물 화분','축제 체험관',
 '축제 공연','체육 교구','독서 행사','지역 봉사','요일 선택 카드',
 '수 카드','한글 카드','도형 카드','작품 전시 장소','학습 활동',
 '이동 수단','동물','바다 생물','일기 예보의 날씨','과일 가게 과일',
 '곤충','주방 도구','입을 옷','집 안의 가구','가전제품',
 '우주에서 볼 수 있는 것','캠핑 준비물','놀이터 시설','신발','마을 시설',
 '자연 관찰 동물','식사 도구','교실 물건','정원 식물','하늘에서 볼 수 있는 것'
];
var GED_CHOICE_SCENES=GED_COUNT_SCENES.map((x,i)=>({...x,name:GED_CHOICE_NAMES[i],iconName:x.iconName||x.name}));
/* v3는 기존 소재 간 대상 중복을 줄이되 이전에 저장한 문항은 보존한다. */
var GED_COUNT_SCENES_V3=GED_COUNT_SCENES.map((x,i)=>{
  const alternatives={3:['A','B','C','D','E','F'],12:['독서','과학','요가','서예','국악','체육'],
    23:['태양','달','별','꽃','나비','바다'],57:['칠판','시계','책상','의자','지우개','공책']};
  if(i===47)return {...x,name:'옷차림 물품',unit:'개'};
  if(i===51)return {...x,name:'캠핑 관련 그림',unit:'장'};
  return alternatives[i]?{...x,items:alternatives[i]}:x;
});
var GED_CHOICE_SCENES_V3=GED_COUNT_SCENES_V3.map((x,i)=>({...x,name:i===47?'옷차림 물품':i===51?'캠핑 관련 그림':GED_CHOICE_NAMES[i],iconName:x.iconName||x.name}));
var GED_COUNT_SEVENTH_V4=[
 '도덕','요리','데이지','G','나무', '탁구','딸기','원예','옥수수','공기놀이',
 '강','달','미술','수열','농업', '양배추','미술','꿀','깨','계산',
 '비파','구름','바다','나무','검정', '형광펜','귤','커피','튤립','서예',
 '인형극','야구공','책 교환','기부','일요일', '7','사','마름모','병원','과학',
 '택시','나비','고래','안개','복숭아', '메뚜기','가위','운동화','식탁','라디오',
 '지구','침낭','정글짐','발레화','학교', '곰','국자','풀','난초','무지개'
];
var GED_COUNT_SCENES_V4=GED_COUNT_SCENES_V3.map((scene,i)=>({...scene,items:[...scene.items,GED_COUNT_SEVENTH_V4[i]]}));
var GED_CHOICE_SCENES_V4=GED_CHOICE_SCENES_V3.map((scene,i)=>({...scene,items:[...scene.items,GED_COUNT_SEVENTH_V4[i]]}));
/* v5의 61~62번은 다양한 진로와 AI 활용 분야를 소개한다. */
var GED_COUNT_FUTURE_SCENES=[
 {name:'진로 체험',unit:'개',iconName:'미래 직업',items:['소프트웨어 개발','디자인','데이터 분석','의료','교육','사진 촬영','요리','농업','소방','건축']},
 {name:'AI 모델',unit:'개',iconName:'AI 모델',items:['대화 모델','그림 모델','음악 모델','음성 모델','번역 모델','문서 모델','코딩 모델','분석 모델','학습 모델','영상 모델']}
];
/* 실제 제품 로고가 아니라 각 분야의 활동을 나타내는 그림이다. */
GED_COUNT_FUTURE_SCENES[0].v5Icons={
 '소프트웨어 개발':{svg:'<rect x="7" y="7" width="36" height="27" rx="2"/><path d="M3 38 H47 L44 43 H6 Z M16 17 L12 21 L16 25 M34 17 L38 21 L34 25 M28 15 L22 27 M18 39 H32"/>'}
};
GED_COUNT_FUTURE_SCENES[1].v5Icons={
 '코딩 모델':{svg:'<rect x="6" y="8" width="38" height="26" rx="2"/><path d="M15 17 L11 21 L15 25 M35 17 L39 21 L35 25 M28 15 L22 27 M5 38 H45 L42 42 H8 Z"/>'},
 '학습 모델':{svg:'<path d="M5 18 Q15 13 25 19 Q35 13 45 18 V37 Q35 32 25 38 Q15 32 5 37 Z M25 19 V38 M9 23 Q15 20 21 23 M29 23 Q35 20 41 23 M11 10 L17 7 L23 10 M27 10 L33 7 L39 10"/><circle cx="17" cy="7" r="2"/><circle cx="33" cy="7" r="2"/>'},
 '번역 모델':{svg:'<rect x="5" y="8" width="18" height="22" rx="3"/><rect x="27" y="20" width="18" height="22" rx="3"/><path d="M11 27 L14 14 L17 27 M12 23 H16 M32 26 H40 M36 24 V34 M32 31 L40 36 M8 37 H20 M17 34 L20 37 L17 40"/><text x="36" y="37" text-anchor="middle" font-size="7" fill="#222" stroke="none">가</text>'}
};
// 1~30번 상황의 8~10번째 후보. [이름, 기존 이미지 파일명(확장자 제외) 또는 @전용렌더러/@SVG]
const GED_COUNT_EXTRA_1_30 = [
 [['기술','@책'],['음악','@책'],['미술','@책']],
 [['추리','@책'],['그림책','@책'],['수필','@책']],
 [['난초','orchid'],['수선화','@SVG'],['카네이션','@SVG']],
 [['H','@인물'],['I','@인물'],['J','@인물']],
 [['구름','@깃발'],['나비','@깃발'],['하트','@깃발']],
 [['줄넘기','leap_rope'],['태권도','@SVG'],['탁구','@중복제외']],
 [['바나나','banana'],['레몬','lemon'],['수박','watermelon']],
 [['체육','physical_education'],['연극','theater'],['원예','@중복제외']],
 [['멸치볶음','@SVG'],['오이무침','@SVG'],['감자조림','@SVG']],
 [['딱지치기','@SVG'],['비석치기','@SVG'],['실뜨기','@SVG']],
 [['공원','park'],['박물관','museum'],['미술관','art_gallery']],
 [['강','river'],['새','bird'],['구름','cloud']],
 [['요리','cooking'],['사진','camera'],['도예','pottery']],
 [['함수','@책'],['방정식','@책'],['수학 퍼즐','@책']],
 [['항공','airplane'],['음악','music_activity'],['환경미화','cleaning']],
 [['배추','@SVG'],['무','@SVG'],['당근','@SVG']],
 [['국악','korean_music'],['음악','music_activity'],['체육','physical_education']],
 [['체리','@SVG'],['블루베리','@SVG'],['마시멜로','@SVG']],
 [['귀리','@SVG'],['흑미','@SVG'],['팥','@SVG']],
 [['측정','ruler'],['분류','organizing'],['그래프','@SVG']],
 [['하프','@SVG'],['트라이앵글','@SVG'],['장구','@SVG']],
 [['강','river'],['숲','forest'],['꽃','flower']],
 [['호수','lake'],['집','house'],['나무','tree']],
 [['산','mountain'],['집','house'],['새','bird']],
 [['흰색','@색종이'],['분홍','@색종이'],['회색','@색종이']],
 [['색연필','@SVG'],['볼펜','@SVG'],['스테이플러','@SVG']],
 [['사과','apple'],['바나나','banana'],['딸기','strawberry']],
 [['요구르트','@SVG'],['코코아','@SVG'],['레모네이드','@SVG']],
 [['해바라기','sunflower'],['알로에','@SVG'],['대나무','@SVG']],
 [['마술','magic'],['국악','korean_music'],['미술','painting']]
];
// 정정: 기존 일곱 번째 후보와 중복되는 항목 두 개를 교체.
GED_COUNT_EXTRA_1_30[5][2]=['수영','@SVG'];
GED_COUNT_EXTRA_1_30[7][2]=['방송','broadcast'];

// 50×50 독립 선화. 기존 specific 객체에 넣는다.
const GED_COUNT_EXTRA_SVG_1_30={
 '수선화':`<path d="M25 23 V43 M25 38 Q16 31 15 25 M25 37 Q33 32 35 25 M25 10 Q20 4 18 11 Q10 10 14 17 Q8 21 16 23 Q15 30 22 26 Q25 33 28 26 Q35 30 34 23 Q42 21 36 17 Q40 10 32 11 Q30 4 25 10 Z"/><circle cx="25" cy="18" r="5"/>`,
 '카네이션':`<path d="M25 23 V43 M25 35 Q16 30 16 24 M25 36 Q34 32 34 26 M13 12 L16 8 L20 10 L23 7 L26 10 L30 7 L33 10 L38 9 L37 16 Q34 24 25 24 Q16 24 13 17 Z M18 14 Q20 19 22 20 M32 13 Q30 19 28 20"/>`,
 '태권도':`<circle cx="25" cy="9" r="4"/><path d="M22 14 L16 22 L23 26 L27 19 L34 23 L41 17 M23 26 L18 37 L11 42 M23 26 L32 31 L39 30 M16 22 L9 19 M24 16 L29 18 M19 24 L27 27"/>`,
 '수영':`<circle cx="22" cy="16" r="4"/><path d="M24 20 Q30 19 33 24 L39 26 M20 20 L14 25 L9 23 M20 21 L28 28 M6 32 Q10 28 14 32 T22 32 T30 32 T38 32 T45 32 M6 38 Q10 34 14 38 T22 38 T30 38 T38 38 T45 38"/>`,
 '멸치볶음':`<path d="M8 29 Q25 35 42 29 Q39 42 25 42 Q11 42 8 29 Z M12 27 Q18 19 25 25 L30 21 L29 27 L31 31 Q21 33 12 27 Z M22 26 H22.5 M29 26 Q35 20 40 24 L43 21 L42 27 L43 29 Q37 32 29 28"/>`,
 '오이무침':`<path d="M8 30 Q25 35 42 30 Q39 42 25 42 Q11 42 8 30 Z"/><circle cx="18" cy="26" r="5"/><circle cx="28" cy="25" r="5"/><circle cx="36" cy="28" r="4"/><path d="M16 25 H20 M26 24 H30 M35 27 H37"/>`,
 '감자조림':`<path d="M8 30 Q25 35 42 30 Q39 42 25 42 Q11 42 8 30 Z M12 25 L16 20 L23 21 L24 28 L18 31 L12 28 Z M25 22 L32 20 L38 24 L37 29 L30 31 L25 28 Z M17 25 H19 M30 25 H32"/>`,
 '딱지치기':`<path d="M8 14 L22 8 L29 22 L15 28 Z M15 11 L22 22 M22 8 L15 28 M24 29 L37 21 L44 34 L31 42 Z M31 25 L38 37 M37 21 L31 42"/>`,
 '비석치기':`<path d="M8 39 H42 M14 38 L16 19 L24 19 L26 38 Z M30 32 Q34 27 40 31 L41 36 Q36 40 30 37 Z M17 23 H23 M17 27 H23"/>`,
 '실뜨기':`<path d="M6 15 L10 11 L14 17 L16 8 L19 9 L19 19 M44 15 L40 11 L36 17 L34 8 L31 9 L31 19 M10 19 L18 35 L25 24 L32 35 L40 19 M10 19 L25 31 L40 19 M18 35 H32 M19 19 L25 24 L31 19"/>`,
 '배추':`<path d="M14 38 H36 L34 44 H16 Z M25 38 Q9 30 15 16 Q20 8 25 16 Q30 8 35 16 Q41 30 25 38 Z M25 16 V38 M17 20 Q22 25 25 29 M33 20 Q28 25 25 29"/>`,
 '무':`<path d="M25 39 Q15 30 18 20 Q25 16 32 20 Q35 30 25 39 Z M25 20 Q20 12 15 13 Q18 20 25 20 Q30 11 35 12 Q33 19 25 20 M21 27 H25 M26 31 H30 M23 35 H27"/>`,
 '당근':`<path d="M25 42 Q15 30 18 21 Q25 18 32 21 Q34 30 25 42 Z M25 20 L22 11 M25 20 L29 10 M25 20 Q17 15 16 12 M21 26 H25 M26 31 H30 M22 35 H26"/>`,
 '체리':`<circle cx="18" cy="32" r="7"/><circle cx="32" cy="32" r="7"/><path d="M18 25 Q18 13 28 9 Q35 14 32 25 M28 9 Q34 6 38 9 Q34 13 28 9"/>`,
 '블루베리':`<circle cx="17" cy="30" r="7"/><circle cx="28" cy="32" r="7"/><circle cx="25" cy="20" r="7"/><path d="M14 28 L17 30 L20 28 M25 30 L28 32 L31 30 M22 18 L25 20 L28 18"/>`,
 '마시멜로':`<path d="M9 19 Q9 15 15 15 H26 Q32 15 32 19 V30 Q32 34 26 34 H15 Q9 34 9 30 Z M9 19 Q20 24 32 19 M23 26 Q23 22 29 22 H37 Q42 22 42 26 V35 Q42 39 37 39 H29 Q23 39 23 35"/>`,
 '귀리':`<path d="M25 40 V11 M25 15 Q17 15 16 10 Q23 9 25 15 M25 21 Q33 21 34 16 Q27 15 25 21 M25 27 Q17 27 16 22 Q23 21 25 27 M25 33 Q33 33 34 28 Q27 27 25 33 M15 42 H35"/>`,
 '흑미':`<path d="M9 31 Q25 37 41 31 Q38 42 25 42 Q12 42 9 31 Z"/><ellipse cx="16" cy="26" rx="1.5" ry="4" transform="rotate(-45 16 26)" fill="#444"/><ellipse cx="23" cy="25" rx="1.5" ry="4" fill="#444"/><ellipse cx="30" cy="25" rx="1.5" ry="4" transform="rotate(45 30 25)" fill="#444"/><ellipse cx="35" cy="28" rx="1.5" ry="4" fill="#444"/>`,
 '팥':`<path d="M9 31 Q25 37 41 31 Q38 42 25 42 Q12 42 9 31 Z"/><ellipse cx="17" cy="26" rx="4" ry="3"/><ellipse cx="26" cy="24" rx="4" ry="3"/><ellipse cx="34" cy="27" rx="4" ry="3"/><path d="M16 26 H18 M25 24 H27 M33 27 H35"/>`,
 '그래프':`<path d="M9 8 V41 H43 M14 36 L22 27 L28 30 L39 14 M35 14 H39 V18"/><circle cx="22" cy="27" r="2"/><circle cx="28" cy="30" r="2"/>`,
 '하프':`<path d="M12 40 Q26 41 38 35 L34 10 Q28 4 19 9 Q14 12 16 19 L16 35 Z M16 35 L34 11 M20 30 V13 M24 27 V12 M28 23 V12 M32 18 V12 M12 40 L10 44 H40 L38 35"/>`,
 '트라이앵글':`<path d="M25 9 L7 39 H42 L28 15 M21 9 L25 5 L29 9 M34 28 L43 20 M41 18 L45 22"/>`,
 '장구':`<path d="M7 16 Q10 11 15 15 L23 20 H27 L35 15 Q40 11 43 16 V34 Q40 39 35 35 L27 30 H23 L15 35 Q10 39 7 34 Z M15 15 V35 M35 15 V35 M15 18 L23 28 M15 32 L23 22 M27 20 L35 32 M27 30 L35 18"/>`,
 '색연필':`<path d="M12 35 L31 10 L37 15 L18 40 L10 42 Z M31 10 L34 6 L40 11 L37 15 M15 31 L21 36 M10 42 L12 35"/>`,
 '볼펜':`<path d="M13 36 L32 10 L38 14 L19 40 L11 43 Z M32 10 L35 6 L41 10 L38 14 M29 14 L35 18 M12 39 L16 41"/>`,
 '스테이플러':`<path d="M8 31 L12 21 Q14 17 19 17 H36 Q40 17 42 22 L43 27 L16 28 L12 32 Z M8 32 H43 V36 H8 Z M16 28 L20 32 M36 20 L39 24"/>`,
 '요구르트':`<path d="M16 16 H34 L31 40 H19 Z M14 13 H36 V17 H14 Z M27 13 L32 7 H38 M20 24 Q25 21 30 24 V32 Q25 35 20 32 Z"/>`,
 '코코아':`<path d="M12 20 H33 V34 Q33 40 27 40 H18 Q12 40 12 34 Z M33 23 H37 Q43 23 42 29 Q41 34 33 34 M16 12 Q14 9 17 6 M23 13 Q21 10 24 7 M29 12 Q27 9 30 6"/><circle cx="18" cy="23" r="2"/><circle cx="26" cy="23" r="2"/>`,
 '레모네이드':`<path d="M15 17 H35 L32 40 H18 Z M18 23 H32 M28 17 L33 8 H39 M30 14 A7 7 0 1 0 30 28 M30 14 V28 M23 21 H37 M25 16 L35 26 M25 26 L35 16"/>`,
 '알로에':`<path d="M14 34 H36 L33 43 H17 Z M25 34 Q15 24 17 12 Q24 19 25 30 Q27 17 33 10 Q34 25 25 34 M25 34 Q13 31 11 23 Q19 25 25 34 M25 34 Q37 31 39 23 Q31 25 25 34"/>`,
 '대나무':`<path d="M14 34 H36 L33 43 H17 Z M21 34 V8 H25 V34 M28 34 V14 H32 V34 M21 15 H25 M21 23 H25 M28 21 H32 M25 14 Q32 8 38 10 Q33 15 25 16 M21 22 Q14 16 9 18 Q13 23 21 24"/>`
};

// 신규 그림은 50x50 좌표계의 흑백 선화. asset은 assets/count-illustrations/의 파일.
// v5 35번은 기존 v4를 유지하면서 월 카드 1월~10월로 교체해야 한다.
const GED_COUNT_EXTRA_31_60 = {
31:[['그림자극','shadow'],['버블쇼','bubble'],['곡예','acrobat']],
32:[['아령','@v5_dumbbell.jpg'],['운동 밴드','@v5_exercise_band.jpg'],['셔틀콕','@shuttlecock.jpg']],
33:[['작가와의 만남','author'],['독서 마라톤','marathon'],['책 만들기','@craft.jpg']],
34:[['급식 봉사','@v5_meal_service.jpg'],['헌혈','@v5_blood_donation.jpg'],['환경 교육','@v5_environment_education.jpg']],
35:[['8월','card'],['9월','card'],['10월','card']],
36:[['8','card'],['9','card'],['10','card']],
37:[['아','card'],['자','card'],['차','card']],
38:[['육각형','hexagon'],['십자','cross'],['초승달','crescent']],
39:[['카페','cafe'],['문화센터','culture'],['서점','bookstore']],
40:[['관찰','@inquiry_math.jpg'],['실험','@science.jpg'],['조사','@research.jpg']],
41:[['오토바이','motorcycle'],['헬리콥터','helicopter'],['지하철','subway']],
42:[['벌','@bee.jpg'],['개구리','@v5_frog.jpg'],['거북이','@turtle.jpg']],
43:[['해파리','@v5_jellyfish.jpg'],['새우','@v5_shrimp.jpg'],['해마','@v5_seahorse.jpg']],
44:[['우박','hail'],['태풍','typhoon'],['황사','dust']],
45:[['사과','@apple.jpg'],['귤','@mandarin.jpg'],['배','@pear.jpg']],
46:[['딱정벌레','@v5_beetle.jpg'],['사마귀','@v5_mantis.jpg'],['매미','@v5_cicada.jpg']],
47:[['숟가락','@spoon.jpg'],['도마','cuttingboard'],['거품기','whisk']],
48:[['모자','hat'],['목도리','scarf'],['넥타이','tie']],
49:[['식탁','@dining_table_detail.jpg'],['옷장','wardrobe'],['화장대','vanity']],
50:[['전자레인지','@v5_microwave.jpg'],['청소기','@v5_vacuum.jpg'],['에어컨','@v5_air_conditioner.jpg']],
51:[['혜성','comet'],['소행성','asteroid'],['우주정거장','station']],
52:[['돗자리','@exercise_mat.jpg'],['코펠','@pot.jpg'],['손전등','@v5_flashlight.jpg']],
53:[['트램펄린','trampoline'],['흔들말','rockinghorse'],['터널 놀이대','tunnel']],
54:[['축구화','cleats'],['덧신','overshoes'],['스케이트화','skates']],
55:[['은행','bank'],['경찰서','police'],['시장','market']],
56:[['벌','@bee.jpg'],['거북이','@turtle.jpg'],['잠자리','@dragonfly.jpg']],
57:[['물컵','@water.jpg'],['밥그릇','bowl'],['쟁반','tray']],
58:[['연필','@pencil.jpg'],['가위','@scissors.jpg'],['자','@ruler.jpg']],
59:[['국화','@chrysanthemum.jpg'],['코스모스','@cosmos.jpg'],['백합','@lily.jpg']],
60:[['연','@kite.jpg'],['헬리콥터','helicopter'],['번개','@lightning.jpg']]
};
const GED_COUNT_EXTRA_PATHS_31_60={
shadow:'<rect x="5" y="7" width="40" height="32"/><circle cx="25" cy="17" r="5"/><path d="M15 34 Q16 23 25 23 T35 34 M11 44 H39"/>',
bubble:'<circle cx="13" cy="13" r="6"/><circle cx="31" cy="17" r="10"/><circle cx="14" cy="33" r="8"/>',
acrobat:'<circle cx="25" cy="9" r="4"/><path d="M25 13 V26 M25 17 L10 9 M25 17 L40 9 M25 26 L15 40 M25 26 L35 40 M8 43 H42"/>',
dumbbell:'<path d="M4 19 V31 M9 15 V35 M14 19 V31 M36 19 V31 M41 15 V35 M46 19 V31 M14 23 H36 M14 27 H36"/>',
band:'<rect x="5" y="17" width="40" height="16" rx="8"/><rect x="10" y="21" width="30" height="8" rx="4"/>',
author:'<circle cx="25" cy="11" r="5"/><path d="M15 31 Q15 19 25 19 T35 31 M7 34 Q15 29 25 34 Q35 29 43 34 V43 Q34 39 25 44 Q16 39 7 43 Z M25 34 V44"/>',
marathon:'<path d="M5 12 Q15 8 25 14 Q35 8 45 12 V32 Q35 28 25 34 Q15 28 5 32 Z M25 14 V34 M13 39 H37 M30 35 L37 39 L30 43"/>',
serving:'<path d="M7 31 Q25 26 43 31 L39 41 H11 Z M10 27 H40 M15 20 Q10 15 15 10 M25 20 Q20 15 25 10 M35 20 Q30 15 35 10"/>',
blood:'<path d="M25 5 Q15 19 15 25 A10 10 0 0 0 35 25 Q35 19 25 5 Z M21 27 H29 M25 23 V31"/>',
education:'<rect x="6" y="7" width="38" height="25"/><path d="M13 25 Q20 12 25 23 Q28 14 37 14 Q35 25 25 26 M25 26 V31 M13 41 L20 32 M37 41 L30 32"/>',
hexagon:'<path d="M14 7 H36 L46 25 L36 43 H14 L4 25 Z"/>',cross:'<path d="M20 5 H30 V20 H45 V30 H30 V45 H20 V30 H5 V20 H20 Z"/>',crescent:'<path d="M34 7 A19 19 0 1 0 39 40 A16 16 0 0 1 34 7 Z"/>',
cafe:'<path d="M6 21 H44 V43 H6 Z M4 21 L8 9 H42 L46 21 M9 9 V21 M19 9 V21 M29 9 V21 M39 9 V21 M12 27 H22 V43 M27 27 H39 V35 H27 Z"/>',
culture:'<path d="M6 44 V17 L25 8 L44 17 V44 M11 22 H19 V29 H11 Z M31 22 H39 V29 H31 Z M21 44 V31 H29 V44"/>',
bookstore:'<path d="M6 20 H44 V44 H6 Z M5 20 L9 9 H41 L45 20 M11 26 H26 V43 H11 Z M30 28 H39 V38 H30 Z M14 29 V39 M18 29 V39 M22 29 V39"/>',
motorcycle:'<circle cx="12" cy="37" r="7"/><circle cx="39" cy="37" r="7"/><path d="M12 37 L21 25 H30 L39 37 M12 37 H27 L21 25 M28 19 H35 L39 37 M16 22 H24"/>',
helicopter:'<path d="M11 30 Q14 18 31 18 Q40 18 43 28 L38 34 H13 Z M11 27 L4 23 V29 H11 M25 18 V11 M10 10 H40 M17 39 H38 M21 34 L19 39 M35 34 L37 39 M25 20 V28 H40"/>',
subway:'<rect x="10" y="5" width="30" height="34" rx="7"/><path d="M14 11 H36 V23 H14 Z M16 29 H20 M30 29 H34 M15 39 L11 45 M35 39 L39 45 M12 44 H38"/>',
frog:'<circle cx="14" cy="16" r="6"/><circle cx="36" cy="16" r="6"/><path d="M9 19 Q3 35 15 39 Q25 45 35 39 Q47 35 41 19 M16 29 Q25 35 34 29 M9 38 L5 44 M41 38 L45 44"/>',
jellyfish:'<path d="M6 25 A19 19 0 0 1 44 25 Q40 29 35 25 Q30 29 25 25 Q20 29 15 25 Q10 29 6 25 M13 28 Q8 36 14 44 M21 28 Q16 36 22 45 M29 28 Q24 36 30 45 M37 28 Q32 36 38 44"/>',
shrimp:'<path d="M9 14 Q19 4 32 13 Q43 22 37 33 Q31 43 18 38 L12 33 Q25 34 29 25 Q31 19 23 17 L9 20 Z M9 14 L4 9 M10 17 L3 17 M17 17 L20 23 M25 19 L29 24 M33 24 L38 26 M33 33 L38 36"/>',
seahorse:'<path d="M20 5 Q31 3 32 13 L39 17 L31 20 Q29 26 32 31 Q37 39 30 44 Q24 48 20 42 Q18 38 22 36 Q25 35 26 38 M20 5 L16 13 L19 21 Q11 30 20 39 M20 25 L30 25 M18 31 L31 31"/>',
hail:'<path d="M11 27 Q5 27 5 21 Q5 14 13 14 Q16 6 25 8 Q33 8 35 15 Q44 14 44 22 Q44 27 38 27 Z"/><circle cx="14" cy="34" r="2"/><circle cx="25" cy="39" r="2"/><circle cx="36" cy="34" r="2"/>',
typhoon:'<path d="M25 24 Q36 16 31 10 Q25 3 14 10 Q5 16 7 25 Q9 34 19 35 Q29 36 33 29 Q37 22 30 19 Q25 17 22 21 Q19 25 23 27 Q26 29 28 26 M11 38 Q23 47 38 38"/>',
dust:'<path d="M9 15 H35 Q42 15 42 20 Q42 25 36 25 M5 23 H25 M8 31 H39 M13 39 H35"/><circle cx="13" cy="11" r="1"/><circle cx="31" cy="35" r="1"/>',
beetle:'<ellipse cx="25" cy="27" rx="12" ry="16"/><path d="M25 11 V43 M16 15 Q25 19 34 15 M15 21 L7 17 M13 28 H5 M15 35 L8 40 M35 21 L43 17 M37 28 H45 M35 35 L42 40 M21 11 L17 5 M29 11 L33 5"/>',
mantis:'<circle cx="25" cy="10" r="5"/><path d="M25 15 L25 31 M25 20 L15 16 L9 21 M25 20 L35 16 L41 21 M25 31 L17 39 L9 39 M25 31 L33 39 L41 39 M20 15 L16 8 M30 15 L34 8"/>',
cicada:'<ellipse cx="25" cy="25" rx="7" ry="16"/><path d="M19 12 Q5 10 7 34 L19 29 M31 12 Q45 10 43 34 L31 29 M22 20 H28 M22 25 H28 M22 30 H28 M20 37 L15 43 M30 37 L35 43"/>',
cuttingboard:'<path d="M9 13 H33 Q36 13 36 16 V42 H7 V16 Q7 13 9 13 Z M17 13 V7 H27 V13 M12 19 H31 M13 37 H30"/>',
whisk:'<path d="M20 31 L11 43 M23 34 L14 46 M19 31 Q12 14 23 8 Q34 2 39 10 Q45 19 26 34 Z M21 30 Q19 16 27 9 M24 32 Q31 17 36 11"/>',
hat:'<path d="M5 34 Q25 39 45 34 Q42 29 36 29 L33 13 Q25 8 17 13 L14 29 Q8 29 5 34 Z M14 27 Q25 30 36 27"/>',
scarf:'<path d="M15 9 Q25 3 35 9 V19 Q29 22 25 19 V42 H17 V19 Q14 16 15 9 Z M25 19 L32 16 L39 36 L32 39 Z"/>',
tie:'<path d="M19 7 H31 L33 13 L28 18 L34 39 L25 45 L16 39 L22 18 L17 13 Z M22 18 H28 M20 30 L30 25 M18 37 L32 30"/>',
wardrobe:'<rect x="8" y="5" width="34" height="39"/><path d="M25 5 V44 M21 22 V28 M29 22 V28 M12 44 V47 M38 44 V47"/>',
vanity:'<path d="M8 29 H42 V36 H8 Z M12 36 V45 M38 36 V45 M25 29 V25 M15 15 A10 10 0 1 1 35 15 A10 10 0 1 1 15 15"/>',
microwave:'<rect x="5" y="12" width="40" height="27" rx="2"/><rect x="9" y="16" width="23" height="18" rx="2"/><circle cx="38" cy="20" r="2"/><circle cx="38" cy="29" r="2"/>',
vacuum:'<circle cx="20" cy="34" r="9"/><path d="M28 31 Q37 30 36 21 Q36 13 29 12 M29 12 L35 5 M35 5 L42 9 M11 42 H30 M17 34 H23"/>',
aircon:'<rect x="5" y="12" width="40" height="20" rx="3"/><path d="M8 25 H42 M10 29 H40 M13 35 Q9 39 13 43 M25 35 Q21 39 25 43 M37 35 Q33 39 37 43"/>',
comet:'<circle cx="33" cy="31" r="9"/><path d="M27 24 L7 7 L19 27 M30 22 L16 5 M24 30 L5 19 M29 35 L12 35"/>',
asteroid:'<path d="M9 15 L18 7 L30 9 L39 6 L45 19 L42 30 L35 39 L22 43 L11 39 L5 27 Z"/><circle cx="18" cy="18" r="3"/><circle cx="32" cy="24" r="5"/>',
station:'<rect x="19" y="18" width="12" height="14"/><path d="M3 12 H15 V38 H3 Z M35 12 H47 V38 H35 Z M15 25 H19 M31 25 H35 M25 18 V10 M20 9 H30 M7 12 V38 M11 12 V38 M39 12 V38 M43 12 V38"/>',
flashlight:'<path d="M8 19 H30 L39 13 V37 L30 31 H8 Z M12 19 V31 M30 19 V31 M39 18 L46 13 M40 25 H48 M39 32 L46 37"/>',
trampoline:'<ellipse cx="25" cy="27" rx="19" ry="7"/><path d="M6 27 V32 Q25 44 44 32 V27 M11 36 L8 44 M39 36 L42 44 M13 27 H37"/>',
rockinghorse:'<path d="M10 40 Q25 47 41 40 M15 39 L18 26 L14 20 L17 13 L24 16 L28 11 L34 16 L32 24 L37 30 L35 39 M18 26 Q25 29 32 24"/>',
tunnel:'<path d="M5 42 V27 Q5 9 25 9 Q45 9 45 27 V42 M12 42 V28 Q12 16 25 16 Q38 16 38 28 V42 M5 42 H12 M38 42 H45"/>',
cleats:'<path d="M6 30 Q15 31 19 20 L26 23 Q29 30 40 32 L44 36 V39 H6 Z M12 40 V43 M20 40 V43 M34 40 V43 M22 25 L28 27"/>',
overshoes:'<path d="M5 33 Q13 31 18 20 Q24 22 27 27 Q32 31 41 32 Q45 33 45 38 H5 Z M16 27 Q24 32 32 31 M8 38 H43"/>',
skates:'<path d="M12 8 H29 V25 L38 30 Q42 32 42 36 H10 V29 L15 24 Z M12 12 H28 M15 17 H25 M7 42 H43 Q46 42 46 38 M16 36 V42 M36 36 V42"/>',
bank:'<path d="M5 16 L25 5 L45 16 Z M8 19 H42 M11 19 V38 M20 19 V38 M30 19 V38 M39 19 V38 M7 39 H43 M5 44 H45"/>',
police:'<path d="M7 44 V13 H43 V44 M4 13 L25 5 L46 13 M14 44 V29 H24 V44 M29 20 H38 V28 H29 Z M25 14 V24 M20 19 H30"/>',
market:'<path d="M5 20 H45 L41 9 H9 Z M7 20 V43 H43 V20 M10 28 H24 V43 H10 Z M29 28 H39 V35 H29 Z M13 9 V20 M21 9 V20 M29 9 V20 M37 9 V20"/>',
bowl:'<path d="M5 24 H45 Q42 39 25 40 Q8 39 5 24 Z M12 43 H38 M11 20 Q25 16 39 20"/>',
tray:'<rect x="5" y="12" width="40" height="28" rx="4"/><rect x="9" y="16" width="32" height="20" rx="2"/><path d="M5 22 H2 M45 22 H48"/>'
};
function gedExtraSvg31To60(label,key){
 if(key==='card')return `<text x="25" y="34" text-anchor="middle" font-family="sans-serif" font-size="${label.length>2?17:27}" fill="#111" stroke="none">${label}</text>`;
 return GED_COUNT_EXTRA_PATHS_31_60[key]||null;
}


/* 일곱 종류뿐인 요일은 새 버전에서 1월~10월 카드로 변경한다. */
GED_COUNT_EXTRA_1_30[2][0]=['수국','@SVG'];
GED_COUNT_EXTRA_SVG_1_30['수국']='<circle cx="18" cy="12" r="5"/><circle cx="27" cy="9" r="5"/><circle cx="34" cy="15" r="5"/><circle cx="29" cy="22" r="5"/><circle cx="20" cy="22" r="5"/><circle cx="14" cy="18" r="4"/><path d="M25 27 V44 M25 35 Q16 34 14 29 Q22 28 25 35 M25 37 Q33 35 36 30 Q29 30 25 37"/>';
GED_COUNT_EXTRA_1_30[28][0]=['해바라기 화분','@SVG'];
GED_COUNT_EXTRA_SVG_1_30['해바라기 화분']='<path d="M13 34 H37 L34 44 H16 Z M25 34 V24 M25 31 Q16 30 16 25 M25 30 Q34 29 34 24"/><circle cx="25" cy="14" r="6"/><path d="M25 4 V8 M25 20 V24 M15 14 H19 M31 14 H35 M18 7 L21 10 M29 18 L32 21 M32 7 L29 10 M21 18 L18 21"/>';
GED_COUNT_EXTRA_SVG_1_30['배추']='<path d="M14 32 H36 L33 43 H17 Z M25 32 V15 M25 27 Q13 25 14 15 Q22 15 25 24 M25 25 Q36 23 36 13 Q28 13 25 22"/>';
GED_COUNT_EXTRA_SVG_1_30['무']='<path d="M14 32 H36 L33 43 H17 Z M25 32 V20 M25 24 Q12 22 16 12 Q24 15 25 23 M25 24 Q37 22 34 12 Q27 14 25 23"/>';
GED_COUNT_EXTRA_SVG_1_30['당근']='<path d="M14 32 H36 L33 43 H17 Z M25 32 V19 M25 23 L18 10 M25 23 L25 8 M25 23 L32 10 M20 12 L15 8 M30 12 L35 8"/>';
GED_COUNT_EXTRA_SVG_1_30['귀리']='<path d="M9 31 Q25 37 41 31 Q38 42 25 42 Q12 42 9 31 Z"/><ellipse cx="16" cy="26" rx="2" ry="5" transform="rotate(-35 16 26)"/><ellipse cx="25" cy="24" rx="2" ry="5"/><ellipse cx="34" cy="26" rx="2" ry="5" transform="rotate(35 34 26)"/>';
GED_COUNT_EXTRA_1_30[2][0]=['수국','v5_hydrangea'];
GED_COUNT_EXTRA_1_30[2][1]=['수선화','v5_daffodil'];
GED_COUNT_EXTRA_1_30[2][2]=['카네이션','v5_carnation'];
GED_COUNT_EXTRA_1_30[15]=[['배추','v5_cabbage_young'],['무','v5_radish_young'],['당근','v5_carrot_young']];
GED_COUNT_EXTRA_1_30[5][1]=['태권도','v5_taekwondo'];
GED_COUNT_EXTRA_1_30[5][2]=['수영','v5_swimming'];
GED_COUNT_EXTRA_1_30[8]=[['멸치볶음','v5_anchovy'],['오이무침','v5_cucumber_salad'],['감자조림','v5_braised_potato']];
GED_COUNT_EXTRA_1_30[9][0]=['딱지치기','v5_ddakji'];
GED_COUNT_EXTRA_1_30[9][2]=['실뜨기','v5_cat_cradle'];
GED_COUNT_EXTRA_31_60[49][0]=['협탁','side_table'];
GED_COUNT_EXTRA_PATHS_31_60.side_table='<path d="M8 22 H42 V28 H8 Z M11 28 V43 M39 28 V43 M15 31 H35 V36 H15 Z M22 33 H28 M9 22 L13 16 H37 L41 22"/>';
GED_COUNT_EXTRA_31_60[40][1]=['듣기','listening'];
GED_COUNT_EXTRA_PATHS_31_60.listening='<path d="M15 26 Q13 8 27 8 Q40 8 39 21 Q38 28 32 31 Q27 33 27 40 M23 41 Q23 45 27 45 M7 19 Q4 24 7 29 M42 16 Q47 23 42 30"/>';
function gedV5Extras(i){return i<30?GED_COUNT_EXTRA_1_30[i]:GED_COUNT_EXTRA_31_60[i+1];}
function gedV5IconMap(i,extras){
 const out={}; for(const [label,key] of extras){
  if(['@책','@인물','@깃발','@색종이','card'].includes(key))continue;
  if(key==='@SVG')out[label]={svg:GED_COUNT_EXTRA_SVG_1_30[label]};
  else if(key.startsWith('@'))out[label]={file:key.slice(1).replace(/\.jpg$/,'')};
  else if(i>=30&&GED_COUNT_EXTRA_PATHS_31_60[key])out[label]={svg:GED_COUNT_EXTRA_PATHS_31_60[key]};
  else out[label]={file:key};
 }return out;
}
function gedV5Scene(scene,i,choice){
 if(i===34)return {...scene,v5:true,name:choice?'월 선택 카드':'월 카드',iconName:'월 카드',items:Array.from({length:10},(_,k)=>`${k+1}월`)};
 const extra=gedV5Extras(i);return {...scene,v5:true,items:[...scene.items,...extra.map(x=>x[0])],v5Icons:gedV5IconMap(i,extra)};
}
var GED_COUNT_SCENES_V5=[...GED_COUNT_SCENES_V4.map((s,i)=>gedV5Scene(s,i,false)),...GED_COUNT_FUTURE_SCENES.map(s=>({...s,v5:true}))];
var GED_CHOICE_SCENES_V5=[...GED_CHOICE_SCENES_V4.map((s,i)=>gedV5Scene(s,i,true)),...GED_COUNT_FUTURE_SCENES.map(s=>({...s,v5:true}))];
/* 실생활 소재는 상세 원화를 쓰고 숫자·문자·도형 카드는 선화를 유지한다. */
var GED_COUNT_RICH_ASSETS={
 '비석치기':'v5_rich_biseok_play','체리':'v5_rich_cherries','블루베리':'v5_rich_blueberries','마시멜로':'v5_rich_marshmallows',
 '귀리':'v5_rich_oat_grains','흑미':'v5_rich_black_rice','팥':'v5_rich_red_beans','그래프':'v5_rich_graph_chart',
 '하프':'v5_rich_harp','트라이앵글':'v5_rich_triangle_instrument','장구':'v5_rich_janggu',
 '색연필':'v5_rich_colored_pencil','볼펜':'v5_rich_ballpoint_pen','스테이플러':'v5_rich_stapler',
 '요구르트':'v5_rich_yogurt','코코아':'v5_rich_cocoa','레모네이드':'v5_rich_lemonade',
 '해바라기 화분':'v5_rich_sunflower_pot_extra','알로에':'v5_rich_aloe_pot','대나무':'v5_rich_bamboo_pot',
 '그림자극':'v5_rich_shadow_theater','버블쇼':'v5_rich_bubble_show','곡예':'v5_rich_acrobat',
 '작가와의 만남':'v5_rich_author_event','독서 마라톤':'v5_rich_reading_marathon',
 '카페':'v5_rich_cafe_exhibit','문화센터':'v5_rich_culture_center','서점':'v5_rich_bookstore','듣기':'v5_rich_listening',
 '오토바이':'v5_rich_motorcycle','헬리콥터':'v5_rich_helicopter','지하철':'v5_rich_subway_train',
 '우박':'v5_rich_hail','태풍':'v5_rich_typhoon','황사':'v5_rich_yellow_dust','도마':'v5_rich_cutting_board','거품기':'v5_rich_whisk',
 '모자':'v5_rich_hat','목도리':'v5_rich_scarf','넥타이':'v5_rich_tie','협탁':'v5_rich_side_table','옷장':'v5_rich_wardrobe','화장대':'v5_rich_vanity',
 '혜성':'v5_rich_comet','소행성':'v5_rich_asteroid','우주정거장':'v5_rich_space_station',
 '트램펄린':'v5_rich_trampoline','흔들말':'v5_rich_rocking_horse','터널 놀이대':'v5_rich_play_tunnel',
 '축구화':'v5_rich_soccer_cleats','덧신':'v5_rich_shoe_cover','스케이트화':'v5_rich_ice_skates',
 '은행':'v5_rich_bank_building','경찰서':'v5_rich_police_station','시장':'v5_rich_market','밥그릇':'v5_rich_rice_bowl','쟁반':'v5_rich_serving_tray',
 '소프트웨어 개발':'v5_rich_software_developer','번역 모델':'v5_rich_ai_translation','코딩 모델':'v5_rich_ai_coding','학습 모델':'v5_rich_ai_learning'
};

/* v4는 그림 선택용 씨앗을 문항에 저장해 편집·불러오기·오답 재생에서 같은 그림을 유지한다. */
function gedCountRandom(seed){let a=(Number(seed)>>>0)||1;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function gedCountShuffled(scene,seed){const entries=scene.items.map((label,index)=>({label,index})),rng=gedCountRandom(seed);for(let i=entries.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[entries[i],entries[j]]=[entries[j],entries[i]];}return {...scene,items:entries.map(e=>e.label),iconIndices:entries.map(e=>e.index)};}
function gedCountStableChoices(make,seed){const previous=Math.random;Math.random=gedCountRandom((Number(seed)>>>0)^0x9e3779b9);try{return make();}finally{Math.random=previous;}}
/* 60가지 실제 활동: 대상의 종류뿐 아니라 고르는 목적과 순서의 의미를 함께 제시한다.
   v2로 저장된 기존 문제는 그대로 두고 v3부터 이 문맥을 사용한다. */
var GED_COUNT_CONTEXTS=[
['오늘 공부할','공부할 순서를 정하는','오늘 공부할 자료로 고르는'],
['책꽂이에 있는','책꽂이에 나란히 꽂는','독서 모임에서 읽을 책으로 고르는'],
['꽃집에 있는','꽃병에 왼쪽부터 차례대로 꽂는','꽃다발에 넣을 꽃으로 고르는'],
['발표회에 참가한','발표할 순서를 정하는','발표할 사람으로 뽑는'],
['운동장에 준비된','한 줄에 차례대로 세우는','행사에 사용할 깃발로 고르는'],
['체육 시간에 할 수 있는','체험할 순서를 정하는','체육 시간에 할 종목으로 고르는'],
['과일 가게에 있는','진열대에 나란히 놓는','과일 바구니에 담을 과일로 고르는'],
['학교에서 운영하는','소개할 순서를 정하는','가입할 동아리로 고르는'],
['급식에 준비된','식판의 왼쪽부터 차례대로 담는','오늘 먹을 반찬으로 고르는'],
['민속놀이 한마당에서 할 수 있는','체험할 순서를 정하는','체험할 놀이로 고르는'],
['여행 안내 책자에 소개된','방문할 순서를 정하는','여행할 장소로 고르는'],
['작품 전시에 출품된','전시대에 왼쪽부터 차례대로 놓는','전시할 작품으로 고르는'],
['학교에서 운영하는','수강할 순서를 정하는','수강할 프로그램으로 고르는'],
['학교에서 개설한','공부할 순서를 정하는','수강할 과목으로 고르는'],
['진로 박람회에 마련된','체험할 순서를 정하는','참가할 체험으로 고르는'],
['텃밭에 심을 수 있는','화분에 왼쪽부터 차례대로 심는','텃밭에 심을 모종으로 고르는'],
['문화 센터에서 운영하는','수강할 순서를 정하는','수강할 강좌로 고르는'],
['아이스크림에 올릴 수 있는','아래부터 차례대로 올리는','아이스크림에 올릴 토핑으로 고르는'],
['잡곡 가게에서 파는','통에 왼쪽부터 차례대로 담는','밥에 넣을 잡곡으로 고르는'],
['선생님이 제시한','수행할 순서를 정하는','수행할 과제로 고르는'],
['음악실에 있는','무대에 왼쪽부터 차례대로 놓는','연주에 사용할 악기로 고르는'],
['합창단이 연습한','발표할 순서를 정하는','공연에서 부를 노래로 고르는'],
['사진 공모전에 출품된','게시판에 왼쪽부터 차례대로 붙이는','전시할 사진으로 고르는'],
['여행지에서 구입한','우편함에 넣을 순서를 정하는','친구에게 보낼 엽서로 고르는'],
['색종이 상자에 담긴','한 줄에 차례대로 놓는','만들기에 사용할 색종이로 고르는'],
['문구점에 진열된','책상에 왼쪽부터 차례대로 놓는','준비물로 가져갈 문구류로 고르는'],
['간식 상자에 담긴','손님에게 차례대로 내는','함께 먹을 간식으로 고르는'],
['음료수 가게에서 판매하는','진열대에 나란히 놓는','함께 주문할 음료로 고르는'],
['화원에서 판매하는','창가에 왼쪽부터 차례대로 놓는','교실에서 키울 화분으로 고르는'],
['학교 축제에 마련된','방문할 순서를 정하는','방문할 체험 부스로 고르는'],
['지역 축제에서 준비한','무대에 오를 순서를 정하는','관람할 공연으로 고르는'],
['체육관에 준비된','선반에 왼쪽부터 차례대로 놓는','수업에 사용할 도구로 고르는'],
['도서관에서 준비한','진행할 순서를 정하는','참가할 행사로 고르는'],
['마을에서 할 수 있는','실천할 순서를 정하는','참여할 봉사 활동으로 고르는'],
['요일이 적힌','왼쪽부터 차례대로 놓는','모임을 열 요일로 고르는'],
['숫자가 적힌','왼쪽부터 차례대로 놓는','뽑을 카드로 고르는'],
['글자가 적힌','왼쪽부터 차례대로 놓는','게시판에 붙일 카드로 고르는'],
['여러 모양이 그려진','왼쪽부터 차례대로 놓는','꾸미기에 사용할 카드로 고르는'],
['작품을 전시할 수 있는','방문할 순서를 정하는','작품을 전시할 장소로 고르는'],
['수업 시간에 할 수 있는','진행할 순서를 정하는','오늘 할 활동으로 고르는'],
['여행 안내서에 소개된','사진을 왼쪽부터 차례대로 붙이는','여행에서 이용할 이동 수단으로 고르는'],
['동물 그림 자료에 실린','그림을 왼쪽부터 차례대로 붙이는','관찰할 동물로 고르는'],
['바다 생물 도감에 실린','소개할 순서를 정하는','조사할 생물로 고르는'],
['날씨 카드에 그려진','카드를 왼쪽부터 차례대로 놓는','발표 자료에 넣을 날씨로 고르는'],
['과일 가게에서 판매하는','진열대에 나란히 놓는','주스로 만들 과일로 고르는'],
['곤충 도감에 실린','소개할 순서를 정하는','관찰할 곤충으로 고르는'],
['부엌에 준비된','선반에 왼쪽부터 차례대로 놓는','요리에 사용할 도구로 고르는'],
['옷장에 보관된','정리할 순서를 정하는','기부할 물품으로 고르는'],
['가구점에 진열된','카탈로그에 실을 순서를 정하는','집에 들일 가구로 고르는'],
['매장에 진열된','광고에 소개할 순서를 정하는','구입할 제품으로 고르는'],
['우주 그림책에 실린','소개할 순서를 정하는','발표 자료에 넣을 대상으로 고르는'],
['캠핑 안내 자료에 실린','그림을 붙일 순서를 정하는','안내 자료에 넣을 그림으로 고르는'],
['공원에 설치된','둘러볼 순서를 정하는','이용할 시설로 고르는'],
['신발장에 놓인','왼쪽부터 차례대로 놓는','여행에 가져갈 신발로 고르는'],
['마을 지도에 표시된','방문할 순서를 정하는','견학할 시설로 고르는'],
['자연 관찰 그림에 있는','관찰한 그림을 왼쪽부터 차례대로 붙이는','관찰 일지에 적을 동물로 고르는'],
['식탁을 차릴 때 쓰는','식탁에 왼쪽부터 차례대로 놓는','식사에 사용할 도구로 고르는'],
['교실에 준비된','정리함에 차례대로 넣는','수업에 사용할 물건으로 고르는'],
['정원에서 키울 수 있는','화분에 왼쪽부터 차례대로 놓는','정원에 들일 식물로 고르는'],
['하늘 관찰 자료에 그려진','그림을 왼쪽부터 차례대로 붙이는','발표 자료에 넣을 대상으로 고르는']
];
/* 날짜, 자리, 순위는 각각 구별되며 각 대상은 한 번만 쓴다. */
var GED_COUNT_ORDER_ACTIONS=[
r=>`${r}일 동안 하루에 한 권씩 공부할 자료를 정하는`
,r=>`위에서부터 ${r}개의 칸에 한 권씩 꽂는`
,r=>`왼쪽부터 ${r}개의 화병에 한 송이씩 꽂는`
,r=>`첫째부터 ${r}번째까지 발표 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 깃대에 하나씩 다는`
,r=>`${r}일 동안 하루에 한 종목씩 체험할 계획을 정하는`
,r=>`위에서부터 ${r}개의 선반에 하나씩 진열하는`
,r=>`첫째부터 ${r}번째까지 동아리 소개 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 반찬 칸에 한 가지씩 담는`
,r=>`${r}일 동안 하루에 한 놀이씩 체험할 계획을 정하는`
,r=>`첫째부터 ${r}번째까지 방문 순서를 정하는`
,r=>`위에서부터 ${r}개의 전시 칸에 한 점씩 배치하는`
,r=>`${r}주 동안 매주 한 프로그램씩 운영할 순서를 정하는`
,r=>`첫째부터 ${r}번째까지 공부할 과목의 순서를 정하는`
,r=>`${r}일 동안 하루에 한 체험씩 진행할 계획을 정하는`
,r=>`왼쪽부터 ${r}개의 화분에 하나씩 심는`
,r=>`${r}주 동안 매주 한 강좌씩 소개할 순서를 정하는`
,r=>`아래에서부터 ${r}층에 한 가지씩 올리는`
,r=>`왼쪽부터 ${r}개의 통에 한 가지씩 담는`
,r=>`첫째부터 ${r}번째까지 수행할 과제의 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 자리에 하나씩 놓는`
,r=>`첫 곡부터 ${r}번째 곡까지 공연 순서를 정하는`
,r=>`위에서부터 ${r}개의 전시 칸에 한 장씩 붙이는`
,r=>`${r}명의 친구에게 각각 한 장씩 서로 다르게 보내는`
,r=>`위에서부터 ${r}개의 칸에 한 장씩 넣는`
,r=>`왼쪽부터 ${r}개의 정리 칸에 하나씩 놓는`
,r=>`${r}명의 손님에게 각각 한 개씩 서로 다르게 나누어 주는`
,r=>`위에서부터 ${r}개의 선반에 하나씩 놓는`
,r=>`왼쪽부터 ${r}개의 받침대에 하나씩 놓는`
,r=>`첫째부터 ${r}번째까지 방문할 부스의 순서를 정하는`
,r=>`첫 공연부터 ${r}번째 공연까지 무대 순서를 정하는`
,r=>`위에서부터 ${r}개의 선반에 하나씩 놓는`
,r=>`${r}일 동안 하루에 한 행사씩 진행할 순서를 정하는`
,r=>`첫째부터 ${r}번째까지 봉사 활동을 실천할 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 자리에 한 장씩 놓는`
,r=>`위에서부터 ${r}개의 칸에 한 장씩 놓는`
,r=>`왼쪽부터 ${r}개의 칸에 한 장씩 붙이는`
,r=>`위에서부터 ${r}개의 칸에 한 장씩 붙이는`
,r=>`첫째부터 ${r}번째까지 전시 장소를 방문할 순서를 정하는`
,r=>`${r}교시 동안 한 교시에 한 활동씩 진행할 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 칸에 사진을 한 장씩 붙이는`
,r=>`위에서부터 ${r}개의 칸에 그림을 한 장씩 붙이는`
,r=>`첫째부터 ${r}번째까지 소개할 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 자리에 카드를 한 장씩 놓는`
,r=>`위에서부터 ${r}개의 선반에 한 가지씩 진열하는`
,r=>`${r}쪽의 도감에 한 쪽마다 한 마리씩 서로 다르게 싣는`
,r=>`왼쪽부터 ${r}개의 칸에 하나씩 정리하는`
,r=>`위에서부터 ${r}개의 정리 칸에 하나씩 넣는`
,r=>`첫째부터 ${r}번째까지 카탈로그에 소개할 순서를 정하는`
,r=>`${r}일 동안 하루에 한 제품씩 광고할 순서를 정하는`
,r=>`첫째부터 ${r}번째까지 발표할 순서를 정하는`
,r=>`위에서부터 ${r}개의 칸에 한 장씩 붙이는`
,r=>`첫째부터 ${r}번째까지 둘러볼 순서를 정하는`
,r=>`왼쪽부터 ${r}개의 신발 칸에 한 켤레씩 놓는`
,r=>`${r}일 동안 하루에 한 시설씩 방문할 계획을 정하는`
,r=>`위에서부터 ${r}개의 칸에 한 마리씩 그림을 붙이는`
,r=>`왼쪽부터 ${r}개의 칸에 하나씩 놓는`
,r=>`위에서부터 ${r}개의 정리 칸에 하나씩 넣는`
,r=>`왼쪽부터 ${r}개의 자리에 한 화분씩 놓는`
,r=>`첫째부터 ${r}번째까지 발표 자료에 실을 순서를 정하는`
];
var GED_COUNT_CONTEXTS_V5=[...GED_COUNT_CONTEXTS,
 ['진로 체험관에서 소개하는','체험할 순서를 정하는','체험할 분야로 고르는'],
 ['AI 체험관에서 소개하는','체험할 순서를 정하는','체험할 모델로 고르는']
];
GED_COUNT_CONTEXTS_V5[34]=['월이 적힌','왼쪽부터 차례대로 놓는','모임을 열 달로 고르는'];
var GED_COUNT_ORDER_ACTIONS_V5=[...GED_COUNT_ORDER_ACTIONS,
 r=>`첫째부터 ${r}번째까지 체험할 순서를 정하는`,
 r=>`첫째부터 ${r}번째까지 사용해 볼 순서를 정하는`
];
/* 학습지에 들어가는 그림은 SVG 선화로 직접 그린다. 각 항목의 이름은
   그림 아래에 함께 써서 흑백 인쇄에서도 서로 다른 대상을 구별한다. */
function gedCountIcon(scene, label, i){
 const rich=scene.v5&&GED_COUNT_RICH_ASSETS[label];
 const extra=rich?{file:rich}:scene.v5Icons&&scene.v5Icons[label];
 const cropBadge={'배추':'<path d="M10 15 Q25 5 40 15 Q37 37 25 40 Q13 37 10 15 M25 12 V40 M14 20 L25 28 L36 20"/>','무':'<path d="M16 20 Q25 16 34 20 Q34 31 25 40 Q16 31 16 20 Z M25 20 V9 M25 16 L17 10 M25 16 L33 10"/>','당근':'<path d="M15 20 Q25 17 35 20 L25 42 Z M25 19 V7 M25 15 L17 9 M25 15 L33 9 M20 26 H25 M27 31 H31"/>'};
 const badge=(scene.iconName||scene.name)==='채소 모종'&&cropBadge[label]?`<circle cx="41" cy="9" r="9" fill="white" stroke="#333" stroke-width="1"/><g transform="translate(35.5,3.5) scale(.22)" fill="none" stroke="#111" stroke-width="3">${cropBadge[label]}</g>`:'';
 if(extra&&extra.svg)return `<g fill="none" stroke="#222" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${extra.svg}</g>${badge}`;
 if(extra&&extra.file){const path=`assets/count-illustrations/${extra.file}.jpg?v=1`;const url=typeof document!=='undefined'?new URL(path,document.baseURI).href:path;return `<image href="${url}" x="-6" y="0" width="62" height="52" preserveAspectRatio="xMidYMid meet"/>${badge}`;}
 const line='fill="white" stroke="#222" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
 const book=`<path d="M12 7 L38 7 L38 43 L12 43 Z M16 7 V43 M20 15 H34 M20 21 H32 M20 27 H30"/>`;
 const people=`<circle cx="25" cy="14" r="7"/><path d="M11 42 Q11 26 25 26 Q39 26 39 42 Z M18 38 V42 M32 38 V42"/>`;
 const flower=`<path d="M25 25 V44 M25 38 Q17 38 16 31 Q23 32 25 38 M25 35 Q32 30 35 32 Q33 38 25 39"/><circle cx="25" cy="19" r="4"/>${Array.from({length:5},(_,k)=>`<ellipse cx="25" cy="11" rx="4" ry="6" transform="rotate(${k*72} 25 19)"/>`).join('')}`;
 const map=`<path d="M7 12 L19 7 L31 12 L43 7 V38 L31 43 L19 38 L7 43 Z M19 7 V38 M31 12 V43"/><circle cx="25" cy="23" r="4"/>`;
 const photo=`<rect x="6" y="7" width="38" height="34" rx="2"/><circle cx="34" cy="15" r="4"/><path d="M9 36 L19 23 L26 30 L31 25 L41 36 Z"/>`;
 const pencil=`<path d="M13 37 L31 8 L39 13 L21 42 L11 44 Z M16 32 L24 37 M29 11 L37 16"/>`;
 const bowl=`<path d="M6 26 Q8 42 25 42 Q42 42 44 26 Z M8 25 Q25 18 42 25 M16 22 Q12 16 18 12 M25 21 Q21 15 27 10 M34 22 Q30 16 36 12"/>`;
 const music=`<path d="M24 34 V9 L39 6 V30 M24 15 L39 12"/><ellipse cx="19" cy="36" rx="6" ry="4"/><ellipse cx="34" cy="32" rx="6" ry="4"/>`;
 const ball=`<circle cx="25" cy="25" r="18"/><path d="M7 25 H43 M25 7 V43 M12 13 Q25 25 12 37 M38 13 Q25 25 38 37"/>`;
 const flag=`<path d="M11 44 V6 H38 L32 14 L38 22 H11 M6 44 H17"/><circle cx="23" cy="14" r="4"/>`;
 const fruit=`<path d="M25 14 C11 5 6 18 11 31 Q16 44 25 39 Q34 44 39 31 C44 18 39 5 25 14 Z M25 14 Q25 5 33 5 M26 12 Q31 5 38 9 Q34 15 26 12 Z"/>`;
 const cup=`<path d="M11 15 H35 L32 42 H14 Z M35 20 Q44 19 42 27 Q41 31 34 31 M10 10 H36 M20 5 Q17 8 20 11 M28 5 Q25 8 28 11"/>`;
 const card=`<rect x="7" y="6" width="36" height="38" rx="3"/><path d="M12 12 H38 M12 38 H38"/><text x="25" y="${label.length>2?28:31}" text-anchor="middle" fill="#222" stroke="none" font-size="${label.length>2?9:17}">${label.length<4?label:''}</text>`;
 const house=`<path d="M5 24 L25 7 L45 24 M10 21 V42 H40 V21 M21 42 V29 H30 V42 M14 25 H18 M33 25 H37"/>`;
 const pot=`<path d="M12 31 H38 L35 43 H15 Z M25 31 V15 M25 24 Q12 23 13 14 Q23 14 25 24 M25 21 Q36 19 37 10 Q28 11 25 21"/>`;
 const note=`<path d="M11 6 H35 L41 12 V44 H11 Z M34 6 V13 H41 M16 20 H35 M16 26 H35 M16 32 H30"/>`;
 const food=`<path d="M8 38 H42 M11 34 Q11 18 25 18 Q39 18 39 34 Z M15 17 Q14 10 20 9 M24 17 Q23 7 28 7 M33 17 Q32 10 37 9"/>`;
 const icons={
 '학습 자료':book,'책':book,'꽃':flower,'후보':people,'깃발':flag,'운동 종목':ball,'과일':fruit,'동아리':people,'반찬':bowl,'민속놀이':ball,'여행지':map,'그림 작품':photo,'방과 후 프로그램':note,'수학 과목':book,'직업 체험':people,'채소 모종':pot,'문화 센터 강좌':note,'토핑':bowl,'잡곡':bowl,'수학 과제':note,'악기':music,'노래':music,'사진':photo,'그림엽서':photo,'색종이':card,'문구류':pencil,'간식':food,'음료':cup,'화분':pot,'체험 부스':house,'공연':music,'운동 도구':ball,'도서관 행사':book,'봉사 활동':people,'요일 카드':card,'숫자 카드':card,'글자 카드':card,'모양 카드':card,'전시 장소':house,'수업 활동':pencil
 };
 /* 실물 모양을 구별할 수 있는 대상은 항목별 선화를 우선 사용한다. */
 const specific={
'농업':`<path d="M11 17 Q25 7 39 17 H11 M15 17 L18 9 H32 L35 17 M19 19 V23 Q19 30 25 30 Q31 30 31 23 V19 M14 42 Q14 32 25 32 Q36 32 36 42 M39 44 V28 M39 32 Q32 32 33 27 Q38 27 39 32 M39 36 Q45 36 45 31 Q40 31 39 36"/>`,
'마름모':`<path d="M25 6 L43 25 L25 44 L7 25 Z"/>`,
'깨':`<path d="M11 30 Q25 37 39 30 L35 38 H15 Z"/><ellipse cx="18" cy="25" rx="2" ry="4" transform="rotate(-30 18 25)"/><ellipse cx="25" cy="23" rx="2" ry="4"/><ellipse cx="32" cy="25" rx="2" ry="4" transform="rotate(30 32 25)"/>`,
'형광펜':`<path d="M13 35 L31 11 L38 16 L20 40 Z M31 11 L34 7 L41 12 L38 16 M13 35 L10 40 L20 40 M17 30 L24 35"/>`,
'인형극':`<path d="M8 12 H42 V39 H8 Z M8 16 Q17 12 20 18 M42 16 Q33 12 30 18 M21 13 V5 M29 13 V5 M17 23 Q25 14 33 23 V34 H17 Z M21 26 H21.5 M29 26 H29.5 M22 30 Q25 33 28 30"/>`,
'야구공':`<circle cx="25" cy="25" r="18"/><path d="M16 10 Q24 25 16 40 M34 10 Q26 25 34 40 M14 17 L19 19 M13 24 L19 25 M14 31 L19 30 M36 17 L31 19 M37 24 L31 25 M36 31 L31 30"/>`,
'책 교환':`<path d="M8 14 Q17 10 25 15 Q33 10 42 14 V34 Q33 30 25 35 Q17 30 8 34 Z M25 15 V35 M12 20 H20 M30 20 H38 M15 7 H34 L30 4 M34 7 L30 10 M35 42 H16 L20 39 M16 42 L20 45"/>`,
'택시':`<path d="M7 31 L10 23 L15 18 H35 L40 23 L43 31 V36 H7 Z M12 24 H38 M20 18 L22 12 H31 L33 18 M20 24 V31 M32 24 V31"/><circle cx="15" cy="36" r="4"/><circle cx="36" cy="36" r="4"/>`,
'안개':`<path d="M11 22 Q12 14 20 17 Q25 9 32 17 Q40 15 41 22 M8 27 H42 M12 31 H39 M7 35 H43 M14 39 H36"/>`,
'식탁':`<path d="M5 19 L12 15 H38 L45 19 L38 23 H12 Z M10 22 V39 M40 22 V39 M15 23 V35 M35 23 V35 M17 13 Q25 9 33 13 M21 11 V8 M29 11 V8"/>`,
'지구':`<circle cx="25" cy="25" r="18"/><path d="M11 15 L18 14 L21 19 L17 22 L18 27 L13 29 M28 8 L25 14 L30 18 L35 17 L39 22 L35 27 L29 26 L27 33 L22 35 L23 41"/>`,
'침낭':`<path d="M13 12 Q13 7 19 7 H32 Q37 7 37 13 V34 Q37 41 31 42 H19 Q13 41 13 34 Z M14 17 H36 M19 17 V35 M22 21 H32 M22 27 H32 M22 33 H32"/>`,
'정글짐':`<path d="M7 40 V21 L25 10 L43 21 V40 M7 21 L25 31 L43 21 M25 10 V40 M16 15 V35 M34 15 V35 M7 30 L25 40 L43 30 M13 18 L31 28 M19 14 L37 24"/>`,
'발레화':`<path d="M9 31 Q9 25 15 21 L21 17 Q24 16 27 21 L31 27 Q33 30 39 30 Q43 30 42 35 Q40 39 32 39 H16 Q9 38 9 31 Z M16 21 Q22 27 26 32 M22 18 L30 11 M25 21 L35 13"/>`,
'무지개':`<path d="M8 34 A17 17 0 0 1 42 34 M12 34 A13 13 0 0 1 38 34 M16 34 A9 9 0 0 1 34 34 M5 35 Q6 30 11 32 Q15 29 18 34 Q21 34 21 38 H6 Q3 38 5 35 M29 35 Q31 30 35 32 Q39 29 42 34 Q46 34 45 38 H29 Z"/>`,

 '축구':`<circle cx="25" cy="25" r="18"/><path d="M25 15 L32 20 L29 28 H21 L18 20 Z M25 7 V15 M8 21 L18 20 M42 21 L32 20 M14 40 L21 28 M36 40 L29 28"/>`,
 '농구':ball,'배구':`<circle cx="25" cy="25" r="18"/><path d="M25 7 Q12 16 14 31 M25 7 Q25 21 40 28 M14 31 Q27 24 38 39 M8 22 Q19 24 25 35"/>`,
 '야구':`<circle cx="25" cy="25" r="18"/><path d="M14 10 Q25 25 14 40 M36 10 Q25 25 36 40 M14 17 L18 19 M14 24 L19 25 M14 31 L18 30 M36 17 L32 19 M36 24 L31 25 M36 31 L32 30"/>`,
 '테니스':`<ellipse cx="22" cy="19" rx="13" ry="15"/><path d="M16 7 V31 M22 4 V34 M28 7 V31 M10 14 H34 M9 20 H35 M11 26 H33 M28 32 L40 44 M31 29 L43 41"/>`,
 '배드민턴':`<path d="M15 11 L35 11 L31 30 H19 Z M18 13 L21 28 M25 12 V29 M32 13 L29 28 M19 30 Q25 38 31 30 M21 32 Q25 40 29 32"/>`,
 '사과':fruit,'배':`<path d="M25 10 Q29 7 28 4 M25 10 C16 11 21 19 15 25 Q8 34 15 40 Q25 46 35 40 Q42 34 35 25 C29 19 34 11 25 10 Z"/>`,
 '귤':`<circle cx="25" cy="27" r="16"/><path d="M25 11 Q25 5 31 4 M25 10 Q31 4 36 8 Q32 13 25 10 M17 23 h1 M30 29 h1 M21 34 h1"/>`,
 '포도':`<path d="M25 11 Q24 5 30 4 M25 12 Q19 4 13 8 Q16 14 25 12"/>${[[18,17],[26,17],[34,17],[22,24],[30,24],[26,31],[26,38]].map(x=>`<circle cx="${x[0]}" cy="${x[1]}" r="5"/>`).join('')}`,
 '복숭아':`<path d="M25 13 C14 4 6 17 10 29 Q14 40 25 43 Q36 40 40 29 C44 17 36 4 25 13 Q22 19 24 25 M25 13 Q26 5 33 5"/>`,
 '자두':`<ellipse cx="25" cy="27" rx="15" ry="17"/><path d="M25 10 Q25 5 30 4 M25 13 Q22 26 25 40"/>`,
 '상추':`<path d="M25 32 Q8 32 10 19 Q3 13 12 10 Q14 3 21 8 Q25 2 29 8 Q37 3 38 11 Q47 14 40 20 Q41 32 25 32 M15 32 H35 L33 43 H17 Z M25 30 V14"/>`,
 '고추':`<path d="M22 12 Q26 5 32 7 M22 12 C9 12 12 30 19 37 Q24 42 31 43 Q21 36 29 27 Q36 17 28 13 Z"/>`,
 '토마토':`<circle cx="25" cy="27" r="15"/><path d="M25 12 V6 M25 13 L16 9 L19 16 L12 17 L21 19 L25 14 L29 19 L38 17 L31 16 L34 9 Z"/>`,
 '가지':`<path d="M25 11 Q27 5 33 5 M24 12 C13 10 10 18 12 30 Q13 42 25 43 Q37 42 38 30 C40 18 35 10 25 12 M15 14 L20 19 L25 13 L30 19 L35 14"/>`,
 '오이':`<path d="M15 39 Q7 36 13 26 L29 9 Q36 4 39 11 Q42 15 37 20 L22 38 Q18 42 15 39 Z M18 30 h1 M24 23 h1 M30 16 h1"/>`,
 '호박':`<ellipse cx="25" cy="28" rx="18" ry="14"/><ellipse cx="25" cy="28" rx="9" ry="14"/><path d="M25 14 Q22 7 29 6 L31 11"/>`,
 '원':`<circle cx="25" cy="25" r="16"/>`, '삼각형':`<path d="M25 7 L43 40 H7 Z"/>`, '사각형':`<rect x="9" y="9" width="32" height="32"/>`,
 '별':`<path d="M25 5 L30 18 L44 18 L33 27 L37 42 L25 33 L13 42 L17 27 L6 18 L20 18 Z"/>`,
 '하트':`<path d="M25 41 C-4 22 9 3 19 11 Q23 13 25 17 Q27 13 31 11 C41 3 54 22 25 41 Z"/>`,
 '오각형':`<path d="M25 6 L43 19 L36 41 H14 L7 19 Z"/>`
 };
 const flowerHead={
 '장미':`<circle cx="25" cy="17" r="10"/><path d="M25 10 Q17 11 20 18 Q25 23 30 17 Q30 13 25 14 Q22 16 25 18 M25 27 V44 M25 35 Q16 35 15 30 Q21 29 25 35"/>`,
 '국화':flower,
 '튤립':`<path d="M14 9 L20 15 L25 7 L30 15 L36 9 Q36 27 25 27 Q14 27 14 9 Z M25 27 V44 M25 38 Q17 38 15 31 Q22 31 25 38"/>`,
 '백합':`<path d="M25 25 Q9 24 10 10 Q20 12 25 20 Q30 12 40 10 Q41 24 25 25 M25 25 V44 M25 38 Q18 39 15 33 M25 18 V9"/>`,
 '해바라기':`<circle cx="25" cy="18" r="7"/>${Array.from({length:8},(_,k)=>`<ellipse cx="25" cy="7" rx="3" ry="5" transform="rotate(${k*45} 25 18)"/>`).join('')}<path d="M25 26 V44 M25 36 Q16 35 16 30 Q23 30 25 36"/>`,
 '코스모스':`<path d="M25 25 V44 M25 35 Q18 35 15 30"/><circle cx="25" cy="18" r="3"/>${Array.from({length:8},(_,k)=>`<ellipse cx="25" cy="10" rx="3" ry="6" transform="rotate(${k*45} 25 18)"/>`).join('')}`
 };
 const folk={
 '윷놀이':`<path d="M8 12 H40 V17 H8 Z M8 21 H40 V26 H8 Z M8 30 H40 V35 H8 Z M8 39 H40 V44 H8 Z"/>`,
 '제기차기':`<circle cx="25" cy="34" r="6"/><path d="M25 28 L13 9 L20 11 L25 6 L30 11 L37 9 L25 28 M19 13 L25 28 L31 13"/>`,
 '널뛰기':`<path d="M5 28 L44 20 L45 25 L6 33 Z M19 39 L25 28 L31 39 Z M12 17 a4 4 0 1 0 0 -8 a4 4 0 1 0 0 8 M12 17 L12 26 M35 10 a4 4 0 1 0 0 -8 a4 4 0 1 0 0 8 M35 10 L35 20"/>`,
 '투호':`<path d="M16 22 H34 L31 43 H19 Z M13 22 H37 M20 22 L17 5 M25 22 V3 M30 22 L33 5 M14 8 L17 5 L20 8 M30 8 L33 5 L36 8"/>`,
 '팽이':`<path d="M8 20 Q25 12 42 20 Q39 31 25 40 Q11 31 8 20 Z M25 40 V44 M25 20 V8 M20 8 H30"/>`,
 '연날리기':`<path d="M25 5 L41 20 L25 35 L9 20 Z M25 5 V35 M9 20 H41 M25 35 Q38 37 29 43 M32 39 L36 37 M29 42 L25 41"/>`
 };
 const instruments={
 '피아노':`<rect x="6" y="12" width="38" height="26" rx="2"/><path d="M6 25 H44 M12 25 V38 M18 25 V38 M24 25 V38 M30 25 V38 M36 25 V38 M15 25 V32 M27 25 V32 M33 25 V32"/>`,
 '기타':`<path d="M28 16 L38 6 L42 10 L32 20 Q37 27 32 34 Q25 44 15 39 Q7 35 12 28 Q14 25 19 24 Q18 17 23 15 Q26 14 28 16 Z M22 25 a4 4 0 1 0 0 8 a4 4 0 1 0 0 -8 M27 21 L38 10"/>`,
 '바이올린':`<path d="M22 13 L21 6 H29 L28 13 Q36 14 33 21 Q39 25 34 30 Q36 38 30 41 Q25 44 20 41 Q14 38 16 30 Q11 25 17 21 Q14 14 22 13 Z M25 8 V39 M20 24 Q22 28 20 32 M30 24 Q28 28 30 32"/>`,
 '북':`<ellipse cx="25" cy="15" rx="17" ry="6"/><path d="M8 15 V35 Q25 44 42 35 V15 M8 35 Q25 43 42 35 M12 20 L16 34 M38 20 L34 34 M12 6 L24 13 M38 6 L26 13"/>`,
 '플루트':`<path d="M5 27 L41 16 L43 22 L7 33 Z M13 25 L15 30 M19 23 L21 28 M25 21 L27 26 M31 19 L33 24"/>`,
 '나팔':`<path d="M6 18 H24 Q29 18 29 23 V28 Q29 33 24 33 H14 M24 18 L40 10 V36 L24 28 M11 15 V22 M15 15 V22 M19 15 V22 M6 15 V21"/>`
 };
 const tools={
 '연필':pencil,'공책':book,'지우개':`<path d="M9 29 L26 10 L41 23 L24 42 H15 L7 35 Z M15 23 L30 36 M7 43 H43"/>`,
 '자':`<path d="M7 18 L40 10 L43 27 L10 35 Z M13 17 L15 24 M19 15 L21 20 M25 14 L27 21 M31 12 L33 17 M37 11 L39 18"/>`,
 '풀':`<path d="M17 13 H33 V41 H17 Z M20 13 V7 H30 V13 M20 24 H30 M20 29 H30"/>`,
 '가위':`<circle cx="14" cy="35" r="6"/><circle cx="31" cy="35" r="6"/><path d="M18 31 L38 7 M27 31 L10 7 M22 26 L25 23"/>`
 };
 const landscapes={
 '바다':`<circle cx="35" cy="13" r="5"/><path d="M5 28 Q10 23 15 28 T25 28 T35 28 T45 28 M5 36 Q10 31 15 36 T25 36 T35 36 T45 36 M8 22 H42"/>`,
 '산':`<circle cx="36" cy="10" r="4"/><path d="M4 39 L20 12 L28 25 L33 18 L46 39 Z M16 19 L20 23 L24 19"/>`,
 '섬':`<path d="M7 37 Q13 33 19 37 T31 37 T43 37 M10 31 Q25 22 40 31 Z M25 27 V10 M25 13 Q15 6 12 14 M25 13 Q34 6 38 14"/>`,
 '호수':`<path d="M5 24 L17 10 L27 24 M22 24 L31 14 L43 24 M7 32 Q16 27 25 32 T43 32 M10 39 Q17 36 24 39 T40 39"/>`,
 '숲':`<path d="M7 34 L13 15 L19 34 Z M18 34 L25 8 L32 34 Z M31 34 L37 15 L43 34 Z M13 34 V42 M25 34 V42 M37 34 V42 M5 42 H45"/>`,
 '마을':`<path d="M5 24 L15 15 L25 24 M8 22 V40 H22 V22 M25 19 L34 11 L44 19 M28 18 V40 H41 V18 M13 40 V29 H18 V40 M33 25 H37 M3 41 H47"/>`,
 '집':house,'나무':`<circle cx="25" cy="19" r="13"/><path d="M25 18 V43 M25 32 L17 24 M25 28 L33 20 M16 43 H34"/>`,
 '꽃':flower,'새':`<path d="M8 27 Q17 13 29 22 L39 18 L35 26 Q31 37 20 34 Q14 34 8 27 Z M20 25 Q25 25 28 31 M29 23 h1"/>`,
 '구름':`<path d="M12 35 Q5 35 5 28 Q5 22 12 21 Q12 12 21 12 Q28 12 31 19 Q39 15 43 22 Q48 35 37 35 Z"/>`
 };
 /* 활동은 활동 내용을 나타내는 도구를 그린다. */
 const subjects={
 '독서':book,'읽기':book,'낭독':book,'도서관':book,
 '음악':music,'합창':`<circle cx="14" cy="13" r="4"/><circle cx="25" cy="10" r="4"/><circle cx="36" cy="13" r="4"/><path d="M6 31 Q6 21 14 21 Q22 21 22 31 M17 31 Q17 19 25 19 Q33 19 33 31 M28 31 Q28 21 36 21 Q44 21 44 31 M12 37 H38"/>`,'연주':music,
 '미술':`<path d="M25 7 C14 7 6 15 6 25 C6 35 14 42 24 42 H29 Q34 42 32 37 Q30 33 36 32 Q44 30 44 23 C44 14 35 7 25 7 Z"/><circle cx="16" cy="18" r="3"/><circle cx="24" cy="14" r="3"/><circle cx="33" cy="18" r="3"/><circle cx="14" cy="27" r="3"/>`,
 '과학':`<path d="M20 6 H30 M22 6 V20 L10 39 Q9 43 14 43 H36 Q41 43 40 39 L28 20 V6 M15 33 H35"/><circle cx="22" cy="29" r="2"/><circle cx="28" cy="25" r="2"/>`,
 '사진':`<rect x="6" y="15" width="38" height="25" rx="3"/><circle cx="25" cy="27" r="8"/><path d="M12 15 L16 9 H25 L28 15 M35 19 H39"/>`,
 '요리':`<path d="M11 24 H39 L36 42 H14 Z M8 24 H42 M17 18 Q14 13 18 8 M25 18 Q22 13 26 8 M33 18 Q30 13 34 8"/>`,
 '체육':ball,'운동':ball,'계산':`<rect x="10" y="6" width="30" height="38" rx="2"/><rect x="15" y="10" width="20" height="7"/><path d="M16 23 h3 M24 23 h3 M32 23 h3 M16 29 h3 M24 29 h3 M32 29 h3 M16 35 h3 M24 35 h3 M32 35 h3"/>`,
 '도예':`<path d="M17 8 H33 M19 8 Q20 16 14 22 Q10 27 13 36 Q15 42 25 42 Q35 42 37 36 Q40 27 36 22 Q30 16 31 8 M14 29 H36"/>`,
 '서예':`<path d="M8 38 L30 8 L36 13 L14 42 L7 43 Z M29 10 L34 15 M29 31 H42 M35 24 V39"/>`,
 '목공':`<path d="M6 34 L38 9 L42 14 L10 39 Z M10 31 L14 36 M16 26 L20 31 M22 22 L26 27 M28 17 L32 22"/>`,
 '원예':pot,'요가':`<circle cx="25" cy="10" r="5"/><path d="M25 15 V29 M25 20 L13 15 M25 20 L37 15 M25 29 L14 37 L6 34 M25 29 L36 37 L44 34 M5 42 H45"/>`,
 '제빵':food,'소방':`<path d="M10 25 Q10 12 25 12 Q40 12 40 25 H10 M6 25 H44 V29 H6 Z M15 29 V39 H35 V29 M21 17 H29 V24 H21 Z"/>`,
 '의료':`<rect x="8" y="15" width="34" height="26" rx="3"/><path d="M18 15 V9 H32 V15 M22 21 H28 V26 H33 V32 H28 V37 H22 V32 H17 V26 H22 Z"/>`,
 '건축':`<path d="M5 40 H45 M9 40 V18 L25 8 L41 18 V40 M16 40 V26 H23 V40 M29 24 H35 V30 H29 Z"/>`,
 '방송':`<rect x="7" y="12" width="36" height="28" rx="3"/><path d="M17 6 L25 12 L33 6 M21 19 L33 26 L21 33 Z"/>`,
 '발표':`<rect x="7" y="7" width="36" height="23"/><path d="M12 25 L20 17 L27 21 L36 12 M25 30 V42 M17 42 H33"/>`,
 '토론':`<path d="M5 9 H31 V27 H19 L13 33 V27 H5 Z M19 31 H35 L41 37 V31 H45 V16 H34 M10 16 H25 M10 21 H22"/>`,
 '전시':photo,'쓰​​기':pencil,'쓰기':pencil,'만들기':tools['가위'],'제작':tools['가위'],'정리':book,'배달':`<rect x="6" y="12" width="25" height="23"/><path d="M31 22 H40 L44 28 V35 H31 Z M10 35 H8 M16 35 H34"/><circle cx="13" cy="36" r="4"/><circle cx="38" cy="36" r="4"/>`,
 '청소':`<path d="M29 6 L21 28 M15 27 L27 30 L32 43 H6 Z M13 32 L10 41 M19 32 L18 42 M25 33 L26 42"/>`,
 '원':specific['원'],'삼각형':specific['삼각형'],'사각형':specific['사각형'],'별':specific['별']
 };
 const symbols={
 '국어':`<path d="M8 9 H42 V40 H8 Z M13 16 H25 M13 22 H25 M13 28 H25"/><text x="34" y="30" text-anchor="middle" stroke="none" fill="#222" font-size="14">가</text>`,
 '수학':`<path d="M8 9 H42 V40 H8 Z M13 18 H23 M18 13 V23 M29 15 L38 24 M38 15 L29 24 M13 31 H23 M29 29 H38 M29 34 H38"/>`,
 '영어':`<path d="M8 9 H42 V40 H8 Z"/><text x="25" y="30" text-anchor="middle" stroke="none" fill="#222" font-size="17">Aa</text>`,
 '사회':`<circle cx="25" cy="25" r="18"/><ellipse cx="25" cy="25" rx="8" ry="18"/><path d="M8 20 H42 M8 30 H42"/>`,
 '역사':`<circle cx="25" cy="25" r="17"/><path d="M25 14 V25 L34 30 M25 8 V11 M25 39 V42 M8 25 H11 M39 25 H42"/>`,
 '동화':`<path d="M6 10 Q16 7 25 12 Q34 7 44 10 V39 Q34 36 25 41 Q16 36 6 39 Z M25 12 V41 M12 17 L15 14 L18 17 L15 20 Z M31 18 H39"/>`,
 '시집':`<path d="M10 7 H38 V43 H10 Z M16 15 H31 M16 20 H34 M16 25 H29 M16 30 H32 M16 35 H27"/>`,
 '여행':map,'대수':`<text x="25" y="32" text-anchor="middle" stroke="none" fill="#222" font-size="16">x+y</text><path d="M10 36 H40"/>`,
 '기하':`<circle cx="18" cy="22" r="11"/><path d="M24 39 L35 14 L46 39 Z"/>`,
 '확률':`<rect x="10" y="10" width="30" height="30" rx="3"/><circle cx="17" cy="17" r="2"/><circle cx="33" cy="17" r="2"/><circle cx="25" cy="25" r="2"/><circle cx="17" cy="33" r="2"/><circle cx="33" cy="33" r="2"/>`,
 '통계':`<path d="M8 6 V42 H44 M14 36 V26 H20 V36 M24 36 V17 H30 V36 M34 36 V9 H40 V36"/>`,
 '미적분':`<path d="M8 6 V42 H44 M10 37 Q18 37 22 30 Q27 22 30 20 Q37 16 42 10"/><text x="36" y="38" text-anchor="middle" stroke="none" fill="#222" font-size="16">∫</text>`,
 '수학사':`<circle cx="25" cy="25" r="17"/><path d="M25 12 V25 L33 29 M8 25 H11 M39 25 H42"/><text x="25" y="41" text-anchor="middle" stroke="none" fill="#222" font-size="8">π</text>`,
 '달':`<path d="M29 7 Q15 9 15 25 Q15 40 31 41 Q8 45 7 25 Q7 7 29 7 Z"/>`,
 '해':`<circle cx="25" cy="25" r="9"/><path d="M25 4 V11 M25 39 V46 M4 25 H11 M39 25 H46 M10 10 L15 15 M35 35 L40 40 M40 10 L35 15 M15 35 L10 40"/>`,
 '물결':`<path d="M5 16 Q10 10 15 16 T25 16 T35 16 T45 16 M5 25 Q10 19 15 25 T25 25 T35 25 T45 25 M5 34 Q10 28 15 34 T25 34 T35 34 T45 34"/>`,
 '김치':`<path d="M7 31 Q25 41 43 31 Q40 43 25 43 Q10 43 7 31 Z M11 30 Q9 21 18 14 Q21 23 19 30 M20 30 Q18 17 27 10 Q32 20 29 30 M29 30 Q32 19 39 17 Q40 26 37 31"/>`,
 '나물':`<path d="M7 31 Q25 41 43 31 Q40 43 25 43 Q10 43 7 31 Z M25 31 V14 M25 23 Q12 24 12 16 Q21 15 25 23 M25 26 Q35 16 39 21 Q37 29 25 29"/>`,
 '두부':`<path d="M7 31 Q25 41 43 31 Q40 43 25 43 Q10 43 7 31 Z M14 17 H25 V28 H14 Z M25 19 H36 V30 H25 Z M17 12 H29 V17 H17 Z"/>`,
 '달걀':`<ellipse cx="25" cy="26" rx="15" ry="18"/><circle cx="25" cy="27" r="6"/>`,
 '콩':`<path d="M7 28 Q25 6 43 27 Q29 45 7 28 Z"/><circle cx="16" cy="27" r="4"/><circle cx="25" cy="24" r="4"/><circle cx="34" cy="27" r="4"/>`,
 '버섯':`<path d="M8 24 Q9 8 25 8 Q41 8 42 24 Z M20 24 V40 H30 V24 M15 18 h1 M25 14 h1 M35 19 h1"/>`,
 '견과':`<ellipse cx="17" cy="25" rx="8" ry="13"/><ellipse cx="33" cy="25" rx="8" ry="13"/><path d="M17 13 V37 M33 13 V37"/>`,
 '초콜릿':`<rect x="10" y="7" width="30" height="36" rx="2"/><path d="M20 7 V43 M30 7 V43 M10 19 H40 M10 31 H40"/>`,
 '딸기':`<path d="M12 18 Q12 37 25 43 Q38 37 38 18 Q25 12 12 18 Z M25 16 L16 9 L19 17 M25 16 L34 9 L31 17 M19 24 h1 M30 24 h1 M24 31 h1"/>`,
 '쿠키':`<circle cx="25" cy="25" r="18"/><circle cx="17" cy="18" r="2"/><circle cx="30" cy="16" r="2"/><circle cx="33" cy="29" r="2"/><circle cx="20" cy="31" r="2"/>`,
 '바나나':`<path d="M9 13 Q9 34 31 35 Q38 35 42 29 Q38 43 27 42 Q8 40 7 16 Z M8 13 L12 9 M40 29 L44 26"/>`,
 '시리얼':`<path d="M7 27 H43 Q41 42 25 42 Q9 42 7 27 Z"/><circle cx="15" cy="23" r="4"/><circle cx="24" cy="21" r="4"/><circle cx="33" cy="23" r="4"/>`,
 '조사':`<circle cx="21" cy="20" r="11"/><path d="M29 28 L41 40 M15 20 H27 M21 14 V26"/>`,'탐구':`<circle cx="21" cy="20" r="11"/><path d="M29 28 L41 40 M17 18 Q21 13 25 18 Q25 21 21 23 V25 M21 29 h1"/>`,
 '보고서':`<path d="M10 6 H33 L40 13 V44 H10 Z M33 6 V14 H40 M16 20 H34 M16 26 H34 M16 32 H29 M16 38 H31"/>`,
 '떡':`<path d="M8 32 H42 M11 30 Q11 21 19 21 Q27 21 27 30 Z M24 30 Q24 19 32 19 Q40 19 40 30 Z M13 35 H39"/>`,
 '빵':`<path d="M9 21 Q7 13 14 11 Q19 6 25 10 Q31 6 36 11 Q43 13 41 21 L38 38 H12 Z M16 22 H34"/>`,
 '과자':`<path d="M11 7 H39 L36 43 H14 Z M15 15 H35 M15 35 H35"/><circle cx="25" cy="25" r="6"/>`,
 '고구마':`<path d="M8 30 Q13 11 30 13 Q43 15 42 23 Q37 38 20 39 Q10 39 8 30 Z M18 23 h2 M30 29 h2"/>`,
 '옥수수':`<path d="M25 7 Q38 8 36 29 Q35 37 25 40 Q15 37 14 29 Q12 8 25 7 Z M18 13 H32 M16 20 H34 M16 27 H34 M20 9 V34 M25 8 V36 M30 9 V34 M15 28 Q8 23 8 19 Q5 36 23 42 M35 28 Q42 23 42 19 Q45 36 27 42"/>`,
 '밤':`<path d="M25 8 Q40 13 41 28 Q41 41 25 43 Q9 41 9 28 Q10 13 25 8 Z M14 34 Q25 29 36 34 M25 8 V4"/>`,
 '물':`<path d="M25 6 Q15 19 12 27 Q8 40 25 43 Q42 40 38 27 Q35 19 25 6 Z"/>`,
 '우유':`<path d="M14 13 L19 6 H32 L37 13 V43 H14 Z M19 6 V13 H37 M19 20 H32 M19 25 H32 M19 30 H28"/>`,
 '차':cup,'주스':`<path d="M12 14 H38 L35 42 H15 Z M17 20 H33 M29 14 L34 5 H41 M22 26 Q25 20 29 26 Q29 31 25 34 Q21 31 22 26 Z"/>`,
 '두유':`<path d="M14 13 L19 6 H32 L37 13 V43 H14 Z M19 6 V13 H37"/><ellipse cx="25" cy="28" rx="7" ry="5"/>`,
 '식혜':`<path d="M11 13 H39 L36 42 H14 Z M12 20 H38 M19 27 h1 M29 30 h1 M23 35 h1"/>`,
 '선인장':`<path d="M12 33 H38 L35 44 H15 Z M25 33 V9 Q25 4 29 6 Q32 7 32 13 V27 M25 25 Q15 25 15 17 Q15 13 19 13 V18 Q19 20 25 20 M32 22 Q38 22 38 16 Q38 12 41 13 Q45 14 44 19 Q44 28 32 28"/>`,
 '허브':`<path d="M12 33 H38 L35 44 H15 Z M25 33 V11 M25 27 Q14 25 14 18 Q22 18 25 25 M25 22 Q36 20 36 12 Q28 13 25 20"/>`,
 '난초':`<path d="M12 34 H38 L35 44 H15 Z M25 34 Q29 23 24 9 M24 12 Q16 3 14 10 Q15 16 24 14 Q31 5 34 11 Q33 17 24 14 M25 30 Q15 31 12 24 Q20 22 25 28"/>`,
 '공':ball,'줄넘기':`<path d="M11 15 Q3 31 12 39 Q25 48 38 39 Q47 31 39 15 M8 8 L14 20 M36 20 L42 8"/>`,
 '라켓':specific['테니스'],'훌라후프':`<ellipse cx="25" cy="25" rx="15" ry="20"/><ellipse cx="25" cy="25" rx="11" ry="16"/>`,
 '매트':`<path d="M7 12 L39 8 L43 34 L11 39 Z M11 34 L43 30 M13 17 L35 14"/>`,
 '고깔':`<path d="M25 7 L39 38 H11 Z M7 38 H43 V42 H7 Z M17 26 H33 M20 19 H30"/>`,
 '퀴즈':`<path d="M9 7 H41 V43 H9 Z"/><text x="25" y="34" text-anchor="middle" stroke="none" fill="#222" font-size="27">?</text>`,
 '강연':`<circle cx="25" cy="12" r="6"/><path d="M17 31 V23 Q17 19 25 19 Q33 19 33 23 V31 M9 30 H41 V41 H9 Z M25 22 V28"/>`,
 '안내':`<circle cx="25" cy="25" r="18"/><path d="M25 21 V35 M25 14 h.1"/>`,
 '돌봄':`<path d="M25 40 C3 26 10 10 18 13 Q23 14 25 19 Q27 14 32 13 C40 10 47 26 25 40 Z"/>`,
 '연극':`<path d="M6 11 Q16 7 25 11 V23 Q23 33 15 36 Q7 32 6 23 Z M25 15 Q35 11 44 15 V26 Q42 35 34 39 Q27 35 25 28 M11 18 h1 M19 18 h1 M11 26 Q15 30 19 26 M30 22 h1 M39 22 h1 M30 31 Q34 28 39 31"/>`,
 '무용':`<circle cx="25" cy="9" r="5"/><path d="M25 14 L21 25 L10 34 H40 L29 25 Z M23 17 L12 14 M27 17 L38 12 M20 34 L15 43 M30 34 L35 43"/>`,
 '국악':instruments['북'],'마술':`<path d="M11 26 H39 L35 41 H15 Z M9 26 H41 M31 8 L18 22 M29 8 L33 11 M14 8 V15 M10 11 H18 M39 16 V22 M36 19 H42"/>`,
 '학교':`<path d="M6 19 L25 9 L44 19 V42 H6 Z M19 42 V30 H31 V42 M11 24 H16 M34 24 H39 M25 9 V4 H34 V9"/>`,
 '공원':`<path d="M8 39 H42 M12 39 V17 M6 18 Q6 8 12 8 Q18 8 18 18 Z M25 39 V27 H40 V39 M23 27 H42 M27 33 H38"/>`,
 '회관':`<path d="M6 42 V15 H44 V42 M12 15 V9 H38 V15 M14 23 H20 V29 H14 Z M30 23 H36 V29 H30 Z M21 42 V31 H29 V42"/>`,
 '미술관':`<path d="M6 17 L25 7 L44 17 Z M8 19 H42 M11 19 V39 M19 19 V39 M31 19 V39 M39 19 V39 M6 40 H44"/>`,
 '박물관':`<path d="M6 17 L25 6 L44 17 Z M8 19 H42 M11 19 V39 M19 19 V39 M31 19 V39 M39 19 V39 M6 40 H44 M25 10 V15"/>`
 };
 Object.assign(symbols,{
 '봄':`<path d="M25 26 V43 M25 36 Q15 35 14 30"/><circle cx="25" cy="17" r="4"/>${Array.from({length:5},(_,k)=>`<ellipse cx="25" cy="9" rx="4" ry="6" transform="rotate(${k*72} 25 17)"/>`).join('')}`,
 '여름':`<circle cx="25" cy="20" r="8"/><path d="M25 5 V10 M25 30 V35 M10 20 H15 M35 20 H40 M13 8 L17 12 M33 28 L37 32 M37 8 L33 12 M17 28 L13 32 M8 42 Q14 37 20 42 T32 42 T44 42"/>`,
 '가을':`<path d="M25 5 L29 17 L37 10 L35 21 L44 23 L34 29 L38 35 L28 32 L25 43 L22 32 L12 35 L16 29 L6 23 L15 21 L13 10 L21 17 Z M25 23 V43"/>`,
 '겨울':`<path d="M25 5 V43 M8 15 L42 34 M8 34 L42 15 M20 10 L25 15 L30 10 M20 38 L25 33 L30 38 M10 22 L16 20 L15 14 M40 27 L34 29 L35 35 M10 27 L16 29 L15 35 M40 22 L34 20 L35 14"/>`,
 '바다':landscapes['바다'],'강':`<path d="M9 6 Q35 15 18 24 Q4 32 11 44 M26 6 Q48 17 32 26 Q20 33 29 44 M5 14 H10 M38 37 H45"/>`,
 '산':landscapes['산'],'꽃':flower,'체험':`<path d="M8 41 L19 30 M17 27 L30 9 L38 15 L25 33 Z M30 9 L34 5 L42 11 L38 15 M10 41 H40"/>`,
 '보리':`<path d="M25 43 V8 M25 15 Q13 14 15 8 Q23 7 25 15 M25 21 Q37 20 35 14 Q27 13 25 21 M25 27 Q13 26 15 20 Q23 19 25 27 M25 33 Q37 32 35 26 Q27 25 25 33"/>`,
 '현미':`<ellipse cx="16" cy="16" rx="4" ry="9" transform="rotate(-30 16 16)"/><ellipse cx="32" cy="14" rx="4" ry="9" transform="rotate(25 32 14)"/><ellipse cx="25" cy="30" rx="4" ry="9" transform="rotate(-15 25 30)"/><ellipse cx="39" cy="34" rx="4" ry="8" transform="rotate(35 39 34)"/>`,
 '수수':`<path d="M25 43 V12 M25 16 L15 12 M25 20 L36 14 M25 25 L15 24 M25 29 L36 26"/><circle cx="14" cy="10" r="4"/><circle cx="37" cy="12" r="4"/><circle cx="13" cy="23" r="4"/><circle cx="38" cy="25" r="4"/><circle cx="25" cy="10" r="4"/>`,
 '기장':`<path d="M25 43 V9 M25 16 L17 12 M25 20 L33 15 M25 25 L16 22 M25 29 L34 25"/><circle cx="16" cy="11" r="3"/><circle cx="34" cy="14" r="3"/><circle cx="15" cy="21" r="3"/><circle cx="35" cy="24" r="3"/><circle cx="25" cy="8" r="3"/>`,
 '조':`<path d="M25 43 V10 Q16 13 17 25 M25 13 Q34 15 33 27"/><circle cx="16" cy="16" r="2.5"/><circle cx="16" cy="23" r="2.5"/><circle cx="23" cy="13" r="2.5"/><circle cx="30" cy="17" r="2.5"/><circle cx="33" cy="24" r="2.5"/>`
 });
 Object.assign(symbols,{
 '자동차':`<path d="M7 31 L10 22 L17 19 L22 11 H34 L40 20 L44 23 V32 H7 Z M16 20 H37 M23 13 L20 20 M33 13 L37 20"/><circle cx="15" cy="33" r="4"/><circle cx="36" cy="33" r="4"/>`,
 '버스':`<rect x="7" y="10" width="36" height="26" rx="4"/><path d="M10 15 H39 V25 H10 Z M20 15 V25 M30 15 V25 M8 30 H42"/><circle cx="15" cy="36" r="4"/><circle cx="36" cy="36" r="4"/>`,
 '기차':`<rect x="11" y="6" width="28" height="32" rx="7"/><path d="M15 12 H35 V23 H15 Z M25 12 V23 M16 33 H20 M30 33 H34 M17 38 L11 44 M33 38 L39 44 M13 42 H37"/>`,
 '자전거':`<circle cx="12" cy="33" r="9"/><circle cx="38" cy="33" r="9"/><path d="M12 33 L19 20 L27 33 Z M19 20 H31 L38 33 M27 33 L34 16 H39 M17 17 H23"/>`,
 '비행기':`<path d="M25 5 Q28 5 28 12 V21 L43 31 V35 L28 31 V39 L33 43 V45 L25 42 L17 45 V43 L22 39 V31 L7 35 V31 L22 21 V12 Q22 5 25 5 Z"/>`,
 '배':`<path d="M7 31 H43 L38 40 H15 Z M25 30 V8 M25 9 L14 26 H25 M28 12 L37 26 H28 M7 44 Q13 40 19 44 T31 44 T43 44"/>`,
 '강아지':`<path d="M14 14 Q8 9 7 20 Q7 26 13 25 Q14 37 25 39 Q36 37 37 25 Q43 26 43 20 Q42 9 36 14 Q25 8 14 14 Z M16 17 Q11 13 11 22 M34 17 Q39 13 39 22"/><circle cx="20" cy="23" r="1"/><circle cx="30" cy="23" r="1"/><path d="M22 29 Q25 32 28 29 M25 28 V31"/>`,
 '고양이':`<path d="M11 19 L10 8 L19 13 Q25 11 31 13 L40 8 L39 19 Q42 34 25 40 Q8 34 11 19 Z M5 25 L17 27 M5 31 L17 30 M33 27 L45 25 M33 30 L45 31"/><circle cx="19" cy="23" r="1"/><circle cx="31" cy="23" r="1"/><path d="M22 29 L25 31 L28 29"/>`,
 '토끼':`<path d="M15 19 Q9 2 16 5 Q21 7 22 17 M28 17 Q29 3 35 5 Q41 7 35 20 Q41 26 37 34 Q33 41 25 41 Q17 41 13 34 Q9 26 15 19 Z"/><circle cx="20" cy="25" r="1"/><circle cx="30" cy="25" r="1"/><path d="M22 31 Q25 34 28 31"/>`,
 '곰':`<circle cx="14" cy="13" r="7"/><circle cx="36" cy="13" r="7"/><circle cx="25" cy="25" r="15"/><circle cx="20" cy="22" r="1"/><circle cx="30" cy="22" r="1"/><ellipse cx="25" cy="30" rx="5" ry="4"/>`,
 '물고기':`<path d="M6 25 Q18 9 34 18 L44 12 V38 L34 32 Q18 41 6 25 Z M27 17 Q22 25 27 33 M14 24 h1 M18 21 Q20 25 18 29"/>`,
 '게':`<ellipse cx="25" cy="27" rx="13" ry="10"/><path d="M15 20 L10 14 L6 18 L10 22 M35 20 L40 14 L44 18 L40 22 M14 27 L7 26 M15 32 L9 36 M36 27 L43 26 M35 32 L41 36 M20 18 V12 M30 18 V12"/><circle cx="20" cy="10" r="2"/><circle cx="30" cy="10" r="2"/>`,
 '거북이':`<ellipse cx="25" cy="25" rx="13" ry="16"/><circle cx="25" cy="6" r="4"/><path d="M18 13 L10 9 L8 15 L14 20 M32 13 L40 9 L42 15 L36 20 M16 34 L9 40 M34 34 L41 40 M25 9 V41 M13 25 H37 M16 17 H34 M16 33 H34"/>`,
 '문어':`<path d="M13 22 Q10 7 25 7 Q40 7 37 22 V31 Q40 38 44 34 M13 23 V31 Q10 38 6 34 M17 30 Q16 42 11 40 M22 31 Q23 43 19 42 M28 31 Q27 43 31 42 M33 30 Q34 42 39 40"/><circle cx="20" cy="20" r="1"/><circle cx="30" cy="20" r="1"/>`,
 '조개':`<path d="M25 41 Q6 36 7 21 Q7 8 25 6 Q43 8 43 21 Q44 36 25 41 Z M25 39 V8 M23 39 L13 11 M27 39 L37 11 M20 38 L8 22 M30 38 L42 22"/>`,
 '불가사리':`<path d="M25 5 L30 19 L43 15 L35 27 L43 38 L29 34 L25 45 L21 34 L7 38 L15 27 L7 15 L20 19 Z"/><circle cx="25" cy="25" r="2"/>`,
 '맑음':symbols['해'],'구름':landscapes['구름'],'비':`<path d="M10 26 Q5 26 5 21 Q5 15 12 15 Q13 7 22 8 Q29 8 31 15 Q42 12 44 21 Q44 26 38 26 Z M14 31 L11 38 M25 31 L22 38 M36 31 L33 38"/>`,
 '눈':symbols['겨울'],'바람':`<path d="M5 17 H30 Q39 17 39 11 Q39 6 34 6 Q30 6 29 10 M5 25 H40 M5 33 H27 Q35 33 35 39 Q35 44 30 44 Q26 44 25 40"/>`,
 '번개':`<path d="M28 5 L13 27 H23 L19 44 L38 20 H28 L33 5 Z"/>`,
 '레몬':`<path d="M8 25 Q12 9 25 12 Q39 9 42 25 Q39 41 25 38 Q12 41 8 25 Z M8 25 L5 22 M42 25 L45 28 M20 19 Q28 15 34 21"/>`,
 '수박':`<path d="M7 18 Q25 48 43 18 Z M10 23 Q25 43 40 23 M17 22 l1 2 M25 23 l1 2 M33 22 l1 2 M22 29 l1 2 M29 29 l1 2"/>`,
 '파인애플':`<path d="M25 15 Q10 14 13 31 Q15 43 25 44 Q35 43 37 31 Q40 14 25 15 Z M25 15 L16 5 L24 10 L27 4 L30 10 L38 5 L28 15 M15 23 L31 40 M14 30 L26 43 M20 16 L36 33 M35 23 L19 40 M36 30 L24 43 M30 16 L14 33"/>`
 });
 Object.assign(symbols,{
 '나비':`<path d="M25 18 Q13 2 8 10 Q4 18 20 25 Q3 28 11 37 Q17 43 25 30 Q33 43 39 37 Q47 28 30 25 Q46 18 42 10 Q37 2 25 18 Z M25 16 V34 M23 13 L19 8 M27 13 L31 8"/><circle cx="14" cy="15" r="2"/><circle cx="36" cy="15" r="2"/>`,
 '벌':`<ellipse cx="25" cy="27" rx="12" ry="9"/><path d="M18 20 V34 M24 18 V36 M30 19 V35 M37 27 L43 25 L37 23 M17 19 Q11 9 19 10 Q25 11 25 19 M26 19 Q30 9 36 10 Q41 13 32 20 M15 23 L10 19"/>`,
 '무당벌레':`<ellipse cx="25" cy="27" rx="13" ry="15"/><path d="M12 21 H38 M25 21 V42 M18 13 Q25 6 32 13"/><circle cx="18" cy="27" r="2"/><circle cx="32" cy="27" r="2"/><circle cx="19" cy="34" r="2"/><circle cx="31" cy="34" r="2"/>`,
 '잠자리':`<path d="M25 12 V42 M22 12 Q6 3 5 12 Q7 20 22 19 M28 12 Q44 3 45 12 Q43 20 28 19 M22 20 Q8 18 8 27 Q11 32 23 25 M28 20 Q42 18 42 27 Q39 32 27 25"/><circle cx="25" cy="9" r="4"/>`,
 '개미':`<circle cx="14" cy="25" r="5"/><circle cx="24" cy="25" r="5"/><ellipse cx="36" cy="25" rx="7" ry="6"/><path d="M18 20 L14 15 M20 30 L16 37 M25 20 L24 14 M27 30 L30 37 M11 21 L7 16 M15 20 L17 15"/>`,
 '애벌레':`<circle cx="10" cy="28" r="6"/><circle cx="19" cy="27" r="6"/><circle cx="28" cy="26" r="6"/><circle cx="37" cy="23" r="7"/><path d="M34 17 L32 11 M39 17 L41 11 M37 23 h1"/>`,
 '냄비':`<path d="M9 23 H41 L38 39 H12 Z M6 23 H44 M13 18 Q25 10 37 18 M10 18 H40 M25 12 V9 M5 26 H9 M41 26 H45"/>`,
 '프라이팬':`<path d="M7 24 H32 Q30 38 19 38 Q8 38 7 24 Z M32 25 L44 19 L46 22 L32 29 M10 28 H29"/>`,
 '국자':`<circle cx="15" cy="34" r="8"/><path d="M20 28 L37 8 Q40 5 42 8 Q43 10 40 13 L23 31 M10 34 Q15 37 20 34"/>`,
 '접시':`<ellipse cx="25" cy="27" rx="19" ry="12"/><ellipse cx="25" cy="27" rx="13" ry="7"/><path d="M7 31 Q25 44 43 31"/>`,
 '찻잔':cup,'주전자':`<path d="M14 19 H35 L33 39 H16 Z M18 19 Q17 11 25 11 Q33 11 32 19 M35 23 Q44 19 42 29 Q41 33 34 33 M14 24 L8 18 L10 29 L15 31 M21 14 H29"/>`,
 '셔츠':`<path d="M17 7 L25 11 L33 7 L43 14 L38 22 L35 20 V42 H15 V20 L12 22 L7 14 Z M17 7 Q19 17 25 17 Q31 17 33 7 M25 17 V42 M21 24 H23 M21 31 H23"/>`,
 '바지':`<path d="M14 7 H36 L39 43 H28 L25 24 L22 43 H11 Z M14 13 H36 M25 13 V20 M16 17 H20 M30 17 H34"/>`,
 '치마':`<path d="M17 9 H33 V15 L40 41 H10 L17 15 Z M17 15 H33 M21 16 L18 40 M29 16 L32 40"/>`,
 '코트':`<path d="M16 7 L25 11 L34 7 L42 17 L37 22 L35 19 V43 H15 V19 L13 22 L8 17 Z M16 8 L21 22 L25 17 L29 22 L34 8 M25 17 V43 M18 31 H22 M28 31 H32"/>`,
 '양말':`<path d="M16 7 H29 V27 Q29 33 23 36 L15 42 Q9 43 9 37 Q9 34 15 30 L16 26 Z M16 12 H29 M16 27 Q20 31 26 29"/>`,
 '장갑':`<path d="M17 42 L14 28 L9 23 Q6 20 9 18 Q11 17 15 21 V10 Q15 7 18 7 Q21 7 21 10 V20 V7 Q21 4 24 4 Q27 4 27 7 V20 V9 Q27 6 30 6 Q33 6 33 9 V21 V13 Q33 10 36 10 Q39 10 39 13 V28 Q39 37 34 42 Z M17 38 H35"/>`,
 '의자':`<path d="M12 9 H33 V25 H12 Z M10 25 H38 V30 H10 Z M13 30 L11 43 M34 30 L37 43 M16 14 H29"/>`,
 '책상':`<path d="M6 19 H44 V24 H6 Z M10 24 V43 M40 24 V43 M14 28 H36 V34 H14 Z M23 31 H27"/>`,
 '침대':`<path d="M6 16 V40 M44 25 V40 M6 33 H44 M10 25 H44 V33 H10 Z M10 20 H21 V25 H10 Z M6 40 V44 M44 40 V44"/>`,
 '소파':`<path d="M10 26 V16 Q10 10 17 10 H33 Q40 10 40 16 V26 M10 22 Q5 22 5 28 V37 H45 V28 Q45 22 40 22 M10 31 H40 M12 37 V42 M38 37 V42 M25 12 V30"/>`,
 '서랍장':`<rect x="9" y="7" width="32" height="36"/><path d="M9 19 H41 M9 31 H41 M22 13 H28 M22 25 H28 M22 37 H28"/>`,
 '책장':`<rect x="8" y="6" width="34" height="38"/><path d="M8 18 H42 M8 30 H42 M14 8 V17 M20 8 V17 M27 8 V17 M14 20 V29 M21 20 V29 M33 20 V29 M14 32 V43 M23 32 V43 M30 32 V43"/>`,
 '텔레비전':`<rect x="6" y="10" width="38" height="27" rx="3"/><path d="M11 15 H39 V31 H11 Z M20 37 L17 42 M30 37 L33 42 M15 42 H35"/>`,
 '냉장고':`<rect x="12" y="5" width="26" height="40" rx="3"/><path d="M12 23 H38 M17 13 V19 M17 28 V35"/>`,
 '세탁기':`<rect x="8" y="6" width="34" height="38" rx="2"/><circle cx="25" cy="28" r="11"/><path d="M8 15 H42 M14 10 h2 M20 10 h2 M17 28 Q22 23 26 28 T34 28"/>`,
 '선풍기':`<circle cx="25" cy="20" r="15"/><circle cx="25" cy="20" r="3"/><path d="M25 17 Q16 5 20 8 Q29 7 28 18 M28 21 Q43 18 39 24 Q35 30 27 23 M23 22 Q19 37 15 30 Q13 25 22 19 M25 35 V42 M17 43 H33"/>`,
 '전등':`<path d="M15 23 Q10 17 14 10 Q18 5 25 5 Q32 5 36 10 Q40 17 35 23 L31 29 H19 Z M19 29 H31 M20 34 H30 M22 39 H28 M22 13 L25 20 L28 13 M25 20 V29"/>`,
 '시계':`<circle cx="25" cy="25" r="18"/><path d="M25 7 V11 M25 39 V43 M7 25 H11 M39 25 H43 M25 14 V25 L34 30"/>`,
 '태양':symbols['해'],'행성':`<circle cx="25" cy="25" r="11"/><path d="M15 17 Q4 19 5 27 Q6 34 18 31 M35 17 Q46 16 45 23 Q44 30 34 32 M15 30 L35 20"/>`,
 '로켓':`<path d="M25 5 Q35 12 34 29 L25 37 L16 29 Q15 12 25 5 Z M16 23 L9 29 V37 L17 32 M34 23 L41 29 V37 L33 32 M21 37 L25 44 L29 37"/><circle cx="25" cy="19" r="4"/>`,
 '인공위성':`<rect x="20" y="19" width="10" height="12"/><path d="M20 22 L12 15 M30 28 L38 35 M5 10 L12 5 L20 13 L13 20 Z M30 37 L37 30 L45 38 L38 45 Z M24 19 V11 Q32 12 34 6 M22 25 H28"/>`,
 '텐트':`<path d="M4 41 L25 8 L46 41 Z M13 41 L25 20 L37 41 M25 20 V41 M6 41 H44"/>`,
 '랜턴':`<path d="M17 14 V10 Q17 4 25 4 Q33 4 33 10 V14 M13 16 H37 L34 38 H16 Z M12 38 H38 V43 H12 Z M19 20 H31 V34 H19 Z M22 20 L28 34 M28 20 L22 34"/>`,
 '배낭':`<path d="M13 15 Q13 8 25 8 Q37 8 37 15 V42 H13 Z M19 8 Q19 3 25 3 Q31 3 31 8 M18 28 H32 V38 H18 Z M13 19 Q7 19 7 31 M37 19 Q43 19 43 31"/>`,
 '물병':`<path d="M19 6 H31 V12 L35 17 V42 H15 V17 L19 12 Z M19 6 V3 H31 V6 M15 25 H35 M15 33 H35"/>`,
 '나침반':`<circle cx="25" cy="25" r="18"/><path d="M25 9 V13 M25 37 V41 M9 25 H13 M37 25 H41 M31 16 L27 27 L17 34 L22 23 Z"/>`,
 '모닥불':`<path d="M8 41 L42 32 M8 32 L42 41 M18 35 Q10 26 20 17 Q18 25 25 27 Q31 20 27 10 Q42 23 34 34 Q30 40 25 37 Q21 40 18 35 Z"/>`,
 '미끄럼틀':`<path d="M9 41 V14 H20 L39 37 M7 14 H21 L42 37 L39 41 L18 20 H13 V41 M6 41 H16 M10 20 H15 M10 27 H15 M10 34 H15"/>`,
 '그네':`<path d="M5 42 L15 8 H35 L45 42 M12 18 H38 M20 8 V30 M30 8 V30 M17 30 H33 V34 H17 Z"/>`,
 '시소':`<path d="M5 22 L44 14 L45 19 L6 27 Z M19 41 L25 24 L31 41 Z M7 16 V22 M41 8 V15"/>`,
 '철봉':`<path d="M8 42 V10 H42 V42 M6 42 H11 M39 42 H44 M12 15 H38"/>`,
 '모래상자':`<path d="M6 25 L25 17 L44 25 L25 34 Z M6 25 V37 L25 44 L44 37 V25 M25 34 V44 M16 26 h1 M27 23 h1 M33 27 h1"/>`,
 '회전목마':`<path d="M5 18 L25 6 L45 18 Z M8 18 H42 M10 18 V40 M25 18 V40 M40 18 V40 M6 40 H44 M15 28 L19 23 L23 27 L20 32 H15 Z M30 28 L34 23 L38 27 L35 32 H30 Z"/>`,
 '숟가락':`<ellipse cx="15" cy="14" rx="7" ry="10"/><path d="M19 22 L35 42 Q38 44 40 42 Q42 40 39 37 L22 19"/>`,
 '젓가락':`<path d="M11 6 L35 44 M17 6 L40 42 M10 6 L13 5 M16 6 L19 5"/>`,
 '포크':`<path d="M9 7 L14 18 L18 16 L13 5 M16 5 L21 15 L24 13 L20 4 M14 18 Q19 23 24 17 L39 42 M22 19 L36 44"/>`,
 '나이프':`<path d="M10 6 Q22 8 27 22 L40 40 L36 43 L22 27 Q12 22 10 6 Z"/>`,
 '칠판':`<rect x="5" y="8" width="40" height="28"/><path d="M9 12 H41 V31 H9 Z M20 36 L17 43 M30 36 L33 43 M13 18 H25 M13 23 H21"/>`,
 '운동화':`<path d="M7 28 L14 24 L20 13 L27 17 L31 25 L40 29 Q44 31 43 37 H7 Z M8 33 H43 M19 21 L26 23 M18 25 L28 27"/>`,
 '장화':`<path d="M16 7 H32 V28 L40 31 Q43 33 42 39 H11 V34 L16 28 Z M16 12 H32 M12 36 H42"/>`,
 '슬리퍼':`<path d="M12 35 Q10 25 14 12 Q16 6 22 8 Q29 8 29 15 L27 35 Q26 42 20 43 Q14 43 12 35 Z M14 20 Q20 28 28 19 M20 23 V28"/>`,
 '구두':`<path d="M7 29 L15 24 L21 14 L29 18 L31 27 L41 30 L43 36 H7 Z M9 36 V41 H16 V37 M34 36 V41 H41 V36"/>`,
 '샌들':`<path d="M12 35 Q10 25 14 12 Q16 6 22 8 Q29 8 29 15 L27 35 Q26 42 20 43 Q14 43 12 35 Z M13 17 H29 M12 25 H28 M12 32 H27"/>`,
 '등산화':`<path d="M9 24 H15 V9 H29 V23 L38 27 Q43 29 42 38 H7 V29 Z M8 34 H42 M17 13 H27 M17 18 H27 M17 23 H28 M12 38 V42 M34 38 V42"/>`,
 '병원':`<path d="M8 42 V13 H42 V42 M6 42 H44 M19 42 V32 H31 V42 M22 17 H28 V21 H32 V27 H28 V31 H22 V27 H18 V21 H22 Z"/>`,
 '우체국':`<path d="M7 42 V14 H43 V42 M5 42 H45 M13 21 H37 V33 H13 Z M13 21 L25 28 L37 21 M19 14 V8 H31 V14"/>`,
 '소방서':`<path d="M7 42 V13 H43 V42 M5 42 H45 M13 23 H37 V42 M25 4 V16 M19 10 H31 M18 30 H32 M18 36 H32"/>`,
 '약국':`<path d="M8 42 V14 H42 V42 M5 42 H45 M19 14 V8 H31 V14 M22 20 H28 V24 H32 V30 H28 V34 H22 V30 H18 V24 H22 Z"/>`,
 '빵집':`<path d="M7 42 V17 H43 V42 M5 42 H45 M10 17 L13 10 H37 L40 17 M14 25 H36 V34 H14 Z M16 31 Q16 26 20 27 Q23 23 26 27 Q31 24 34 31"/>`
 });
 const kind=scene.iconName||scene.name;
 const isSpecific=['운동 종목','과일','채소 모종','모양 카드'].includes(kind);
 const item=kind==='다양한 소재'?((scene.name==='이동 수단'&&label==='배')?symbols['배']:(specific[label]||flowerHead[label]||folk[label]||instruments[label]||tools[label]||landscapes[label])):['여행지','그림 작품','사진','그림엽서'].includes(kind)?landscapes[label]:(kind==='꽃'||kind==='화분')?flowerHead[label]:kind==='민속놀이'?folk[label]:kind==='악기'?instruments[label]:kind==='문구류'?tools[label]:isSpecific?specific[label]:null;
 let subject=symbols[label]||subjects[label];
 if(kind==='수학 과목'&&label==='수열')subject=`<circle cx="10" cy="25" r="3"/><circle cx="20" cy="25" r="3"/><circle cx="30" cy="25" r="3"/><path d="M37 25 H44 M41 22 L44 25 L41 28"/>`;
 if(kind==='수학 과목'&&label==='함수')subject=`<path d="M8 8 V42 H43 M12 35 Q18 34 23 25 Q28 16 40 11 M37 11 H40 V14"/>`;
 if(kind==='수학 과목'&&label==='방정식')subject=`<text x="25" y="31" text-anchor="middle" fill="#222" stroke="none" font-size="16">x+2=5</text>`;
 if(kind==='수학 과목'&&label==='수학 퍼즐')subject=`<rect x="8" y="8" width="34" height="34"/><path d="M19 8 V42 M30 8 V42 M8 19 H42 M8 30 H42"/><circle cx="13" cy="13" r="2"/><circle cx="35" cy="35" r="2"/>`;
 /* 깃발의 무늬는 서로 다른 그림으로, 색종이는 인쇄 가능한 질감으로 구분한다. */
 if(kind==='깃발'){
   const emblem=symbols[label]||subjects[label]||landscapes[label]||specific[label]||flower;
   subject=`<path d="M7 44 V6 H43 L37 16 L43 26 H7 M3 44 H12"/><g transform="translate(14,8) scale(.32)">${emblem}</g>`;
 }
 if(kind==='색종이'){
   const patterns=[`<path d="M12 13 H38 M12 20 H38 M12 27 H38 M12 34 H38"/>`,`<path d="M13 10 V40 M21 10 V40 M29 10 V40 M37 10 V40"/>`,`<path d="M10 20 L20 10 M10 30 L30 10 M10 40 L40 10 M20 40 L40 20 M30 40 L40 30"/>`,`<path d="M10 10 L40 40 M20 10 L40 30 M30 10 L40 20 M10 20 L30 40 M10 30 L20 40"/>`,`<circle cx="16" cy="16" r="2"/><circle cx="27" cy="16" r="2"/><circle cx="36" cy="16" r="2"/><circle cx="16" cy="28" r="2"/><circle cx="27" cy="28" r="2"/><circle cx="36" cy="28" r="2"/>`,`<path d="M11 15 H39 M11 25 H39 M11 35 H39 M16 10 V40 M26 10 V40 M36 10 V40"/>`];
   const additional=[`<path d="M12 14 H38 M12 20 H38 M12 26 H38 M12 32 H38 M12 38 H38" stroke-width="4"/>`,`<path d="M14 14 L18 18 M18 14 L14 18 M30 14 L34 18 M34 14 L30 18 M14 29 L18 33 M18 29 L14 33 M30 29 L34 33 M34 29 L30 33"/>`,`<circle cx="17" cy="16" r="3"/><circle cx="32" cy="16" r="3"/><circle cx="17" cy="33" r="3"/><circle cx="32" cy="33" r="3"/>`,`<path d="M12 15 H38 M12 25 H38 M12 35 H38 M17 10 V40 M33 10 V40"/>`];
   subject=`<rect x="9" y="9" width="32" height="32"/>${i>=6?additional[(i-6)%4]:patterns[i%6]}`;
 }
 if(kind==='후보'){
   const hair=[`M17 12 Q25 3 33 12`,`M17 11 Q25 5 33 11 M17 11 V16 M33 11 V16`,`M17 12 L20 6 L24 11 L28 6 L33 12`,`M17 11 Q25 3 33 11 M19 9 L31 9`,`M17 12 Q18 5 25 6 Q32 5 33 12 M19 16 H23 M27 16 H31 M23 16 H27`,`M17 12 Q25 4 33 12 M17 12 V20 M33 12 V20`];
   const clothes=[`<path d="M18 30 L25 36 L32 30 M25 36 V43"/>`,`<path d="M17 32 H33 M17 36 H33 M17 40 H33"/>`,`<path d="M18 30 L22 35 L25 32 L28 35 L32 30 M24 37 L25 40 L26 37 Z"/>`,`<path d="M19 31 V42 M25 31 V42 M31 31 V42"/>`,`<path d="M18 31 L32 41 M32 31 L18 41"/>`,`<circle cx="25" cy="35" r="3"/><path d="M25 38 V42"/>`];
   const extraClothes=['<path d="M18 31 H32 M18 36 H32 M18 41 H32 M25 31 V41"/>','<path d="M18 32 L25 40 L32 32 M18 38 H32"/>','<path d="M18 31 H32 M21 31 V42 M29 31 V42"/>','<path d="M18 31 L32 41 M32 31 L18 41 M25 31 V42"/>'];
   subject=people+`<path d="${i===6?'M17 12 Q25 3 33 12 M18 11 Q25 15 32 11':hair[i%6]}"/>${i>=6?extraClothes[(i-6)%4]:clothes[i%6]}`;
 }
 if(['요일 카드','월 카드','숫자 카드','글자 카드'].includes(kind)||/요일$/.test(label)) subject=card;
 /* 주제별 표지는 각 항목의 도구 또는 서로 다른 무늬를 사용한다. */
 let base=item||subject||icons[kind]||card;
 /* 교과와 책 소재는 표지 모양을 유지하고 안쪽 그림으로 구별한다. */
 if(['학습 자료','책'].includes(kind)){
   const cover=label==='도덕'?`<path d="M25 39 C4 27 10 12 18 15 Q23 16 25 21 Q27 16 32 15 C40 12 46 27 25 39 Z"/>`:symbols[label]||subjects[label]||landscapes[label]||book;
   base=`<path d="M9 5 H40 V44 H9 Z M13 5 V44 M16 9 H37 V40 H16 Z"/><g transform="translate(17,13) scale(.38)">${cover}</g>`;
   if(i>=7)base+=['<path d="M17 34 H36"/>','<path d="M17 34 H36 M17 37 H36"/>','<path d="M17 33 H36 M17 36 H36 M17 39 H36"/>'][(i-7)%3];
 }

 /* v4의 추가 소재는 장면별 기본 모양 대신 해당 사물을 그린다. */
 if(i===6&&scene.items.length>=7&&specific[label]&&!['학습 자료','책','깃발','모양 카드'].includes(kind))base=specific[label];
 /* 시험지 축소 인쇄에서도 실루엣이 살아 있도록 세부 선을 덧그린다. */
 const detail={
 '장미':`<path d="M16 14 Q17 7 23 7 M30 10 Q35 15 31 21 M19 23 Q25 27 31 22 M15 30 L21 33 M17 31 L18 34 M24 37 L21 39"/>`,
 '튤립':`<path d="M19 13 Q19 22 25 25 M31 13 Q31 21 25 25 M18 33 L23 38 M25 38 Q32 32 35 33"/>`,
 '사과':`<path d="M14 20 Q11 29 16 35 M34 18 Q39 25 35 33 M29 10 L35 9 M31 11 L34 10"/>`,
 '바이올린':`<path d="M23 10 V38 M27 10 V38 M20 36 Q25 39 30 36 M19 18 Q23 20 19 22 M31 18 Q27 20 31 22 M23 7 H27"/>`,
 '배드민턴':`<path d="M17 15 H33 M18 19 H32 M19 23 H31 M20 27 H30 M22 32 H28"/>`,
 '사진':`<path d="M10 19 H16 M34 19 H39 M18 12 H24 M21 27 Q21 23 25 23"/>`,
 '나비':`<path d="M14 12 L20 20 M12 30 L20 27 M36 12 L30 20 M38 30 L30 27 M23 22 H27 M23 27 H27"/>`,
 '벌':`<path d="M11 12 Q16 13 20 17 M31 17 Q35 13 39 12 M15 25 h1"/>`,
 '잠자리':`<path d="M8 11 L20 16 M42 11 L30 16 M10 26 L21 23 M40 26 L29 23 M23 31 H27 M23 36 H27"/>`,
 '냄비':`<path d="M14 28 Q15 34 17 36 M17 20 H33 M36 28 L35 35"/>`,
 '프라이팬':`<path d="M12 30 Q14 34 20 34 M36 23 L41 21"/>`,
 '셔츠':`<path d="M16 27 H19 M31 27 H34 M17 37 H33"/>`,
 '바지':`<path d="M15 10 H35 M17 18 L20 20 M33 18 L30 20 M14 39 H21 M29 39 H37"/>`,
 '소파':`<path d="M13 16 Q14 12 20 13 M30 13 Q36 12 37 16 M14 27 H21 M29 27 H36"/>`,
 '책장':`<path d="M16 11 H18 M23 14 H25 M32 11 H35 M16 23 H19 M25 26 H29 M32 35 H36"/>`,
 '냉장고':`<path d="M23 12 H31 V18 H23 Z M25 14 H29 M22 28 H32 M22 32 H30 M22 36 H29"/>`,
 '세탁기':`<path d="M14 11 H16 M19 11 H21 M32 10 H38 M20 31 Q25 35 30 31"/>`,
 '로켓':`<path d="M21 12 Q25 10 29 12 M20 28 H30 M21 31 H29 M25 37 V42"/>`,
 '인공위성':`<path d="M9 10 L16 17 M34 34 L41 41 M12 7 L19 14 M31 37 L38 44"/>`,
 '텐트':`<path d="M10 35 L25 13 L40 35 M19 31 L25 22 L31 31 M5 41 L8 38 M42 38 L45 41"/>`,
 '배낭':`<path d="M18 18 H32 M18 23 H32 M22 32 H28 M16 15 Q25 12 34 15"/>`,
 '나침반':`<path d="M25 15 V18 M25 32 V35 M15 25 H18 M32 25 H35 M19 32 L30 18"/>`,
 '회전목마':`<path d="M13 15 L25 8 L37 15 M13 35 H37 M19 27 V33 M34 27 V33 M10 21 H40"/>`,
 '병원':`<path d="M11 17 H15 V22 H11 Z M35 17 H39 V22 H35 Z M11 29 H15 V34 H11 Z M35 29 H39 V34 H35 Z"/>`,
 '빵집':`<path d="M10 17 Q13 21 16 17 Q19 21 22 17 Q25 21 28 17 Q31 21 34 17 Q37 21 40 17 M18 30 H32"/>`
 };
 if(detail[label])base+=detail[label];
 const marks=[`<circle cx="39" cy="8" r="3"/>`,`<path d="M35 5 L43 11 M43 5 L35 11"/>`,`<path d="M35 11 L39 4 L43 11 Z"/>`,`<rect x="36" y="5" width="6" height="6"/>`,`<path d="M35 8 H43 M39 4 V12"/>`,`<path d="M35 5 H43 V11 H35 Z M35 5 L43 11"/>`];
 /* 각 원화는 독립된 그림 파일이다. 그림 하나가 한 칸에만 들어간다.
    이미지가 로드되지 않으면 아래의 SVG 선화가 대체 그림으로 남는다. */
 const engraved={'장미':'rose','튤립':'tulip','사과':'apple','사진':'camera','나비':'butterfly','바이올린':'violin',
  '국화':'chrysanthemum','백합':'lily','해바라기':'sunflower','코스모스':'cosmos','난초':'orchid','선인장':'cactus','허브':'herb',
  '배':'pear','귤':'mandarin','포도':'grapes','복숭아':'peach','자두':'plum',
  '피아노':'piano','기타':'guitar','북':'drum','플루트':'flute','나팔':'trumpet',
  '자동차':'car','버스':'bus','기차':'train','자전거':'bicycle','비행기':'airplane',
  '축구':'soccer','농구':'basketball','배구':'volleyball','야구':'baseball','테니스':'tennis','라켓':'tennis','배드민턴':'shuttlecock',
  '강아지':'dog','고양이':'cat','토끼':'rabbit','곰':'bear','새':'bird','물고기':'fish',
  '게':'crab','거북이':'turtle','문어':'octopus','조개':'shell','불가사리':'starfish',
  '벌':'bee','무당벌레':'ladybug','잠자리':'dragonfly','개미':'ant','애벌레':'caterpillar',
  '딸기':'strawberry','바나나':'banana',
  '냄비':'pot','프라이팬':'pan','국자':'ladle','접시':'plate','찻잔':'teacup','주전자':'kettle',
  '셔츠':'shirt','바지':'trousers','치마':'skirt','코트':'coat','양말':'socks','장갑':'gloves',
  '의자':'chair','책상':'desk','침대':'bed','소파':'sofa','서랍장':'dresser','책장':'bookcase',
  '텔레비전':'television','냉장고':'refrigerator','세탁기':'washing_machine',
  '레몬':'lemon','수박':'watermelon','파인애플':'pineapple','떡':'ricecake',
  '빵':'bread','쿠키':'cookies','과자':'cookies','고구마':'sweetpotato','옥수수':'corn',
  '선풍기':'fan','전등':'lamp','시계':'clock',
  '텐트':'tent','랜턴':'lantern','배낭':'backpack','물병':'water_bottle','나침반':'compass','모닥불':'campfire',
  '밤':'chestnut','주스':'juice','우유':'milk','물':'water','두유':'soy_milk',
  '연필':'pencil','지우개':'eraser','자':'ruler','풀':'glue','가위':'scissors','공책':'notebook',
  '김치':'kimchi','두부':'tofu','달걀':'egg','버섯':'mushroom','초콜릿':'chocolate',
  '윷놀이':'yut','제기차기':'jegi','널뛰기':'neolttwigi','팽이':'top','연날리기':'kite','나무':'tree',
  '바다':'sea','산':'mountain','구름':'cloud','태양':'sun','해':'sun','맑음':'sun',
  '달':'moon','별':'star','행성':'planet','인공위성':'satellite','로켓':'rocket','호수':'lake','숲':'forest','섬':'island','마을':'village',
  '줄넘기':'leap_rope','훌라후프':'hula','매트':'exercise_mat','고깔':'traffic_cone',
  '미끄럼틀':'slide','그네':'swing','시소':'seesaw','철봉':'horizontal_bar','모래상자':'sandbox','회전목마':'carousel',
  '젓가락':'chopsticks','포크':'fork','숟가락':'spoon','나이프':'knife','운동화':'sneakers','장화':'rubber_boots','슬리퍼':'slippers',
  '음악':'music_activity','독서':'reading','읽기':'reading','낭독':'reading','미술':'painting','제빵':'baking','배달':'delivery','청소':'cleaning','돌봄':'care','강연':'lecture','토론':'discussion','칠판':'blackboard','비':'rain','눈':'snow','바람':'wind','번개':'lightning',
  '조사':'research','보고서':'report','퀴즈':'quiz','미술관':'art_gallery','박물관':'museum','쓰기':'writing','계산':'calculator','발표':'presentation','만들기':'craft','제작':'craft',
  '봄':'spring','여름':'summer','가을':'autumn','겨울':'winter','학교':'school','공원':'park','회관':'community_hall',
  '집':'house','꽃':'flower','강':'river','보리':'barley_grains','현미':'brownrice','기장':'proso_millet_grains','조':'foxtail_millet_grains','콩':'soybeans','수수':'sorghum_grains',
  '연극':'theater','무용':'dance','마술':'magic','소방':'firefighter','의료':'medicine','건축':'architecture','방송':'broadcast',
  '견과':'nuts','시리얼':'cereal','차':'tea','식혜':'sikhye','나물':'greens','투호':'tuho','요가':'yoga','소방서':'fire_station','약국':'pharmacy','빵집':'bakery','도서관':'library','원예':'gardening',
  '서예':'calligraphy','병원':'hospital','우체국':'postoffice','목공':'woodworking','합창':'singing',
  '국악':'korean_music','연주':'instrumental_performance','공':'sports_ball','안내':'guidance','정리':'organizing','체험':'experience','전시':'exhibit','체육':'physical_education','탐구':'inquiry_math',
  '데이지':'v4_daisy','탁구':'v4_pingpong','공기놀이':'v4_gonggi','꿀':'v4_honey','비파':'v4_pipa','커피':'v4_coffee','기부':'v4_donation','고래':'v4_whale','메뚜기':'v4_grasshopper','라디오':'v4_radio','야구공':'baseball','침낭':'v4_sleepingbag','정글짐':'v4_jungle_gym','무지개':'v4_rainbow',
  '지구':'earth_detail','택시':'taxi_detail','농업':'farmer_detail','식탁':'dining_table_detail','형광펜':'highlighter_detail','깨':'sesame_detail','안개':'fog_detail','발레화':'ballet_shoes_detail','책 교환':'book_exchange_detail','인형극':'puppet_theater_detail',
  '소프트웨어 개발':'calculator','디자인':'painting','데이터 분석':'research','교육':'blackboard','사진 촬영':'camera',
  '대화 모델':'discussion','그림 모델':'painting','음악 모델':'music_activity','음성 모델':'broadcast','번역 모델':'writing','문서 모델':'reading','코딩 모델':'calculator','분석 모델':'report','학습 모델':'science','영상 모델':'camera',
  '과학':'science','구두':'dress_shoes','샌들':'sandals','등산화':'hiking_boots','요리':'cooking','도예':'pottery'};
 const isPhotography=label==='사진'&&['동아리','방과 후 프로그램','문화 센터 강좌','체험 부스','다양한 소재'].includes(kind);
 const isBoat=label==='배'&&scene.name==='이동 수단';
 const seedling={'상추':'lettuce_young','고추':'pepper_young','토마토':'tomato_young','가지':'eggplant_young','오이':'cucumber_young','호박':'pumpkin_young','양배추':'v4_cabbage_seedling'};
 const potted={'장미':'rose_pot','국화':'chrysanthemum_pot','백합':'lily_pot','튤립':'v4_tulip_pot'};
 const imageName=kind==='반찬'&&label==='콩'?'beans':kind==='채소 모종'?seedling[label]:kind==='화분'&&potted[label]?potted[label]:isBoat?'boat':engraved[label];
 const matching=!['깃발','모양 카드','학습 자료','책','수학 과목','요일 카드','월 카드','숫자 카드','글자 카드'].includes(kind)&&(label==='사진'?isPhotography:!!imageName);
 let drawing='';
 if(matching){const path=`assets/count-illustrations/${imageName}.jpg?v=1`;
   const url=typeof document!=='undefined'?new URL(path,document.baseURI).href:path;
   drawing=`<image href="${url}" x="-6" y="-2" width="62" height="58" preserveAspectRatio="xMidYMid meet"/>`;
   /* 모종은 서로 비슷한 어린 잎을 가지므로 완전히 자란 채소의 작은 표지를 별도로 붙인다. */
   if(kind==='채소 모종'&&specific[label])drawing+=`<circle cx="41" cy="9" r="9" fill="white" stroke="#333" stroke-width="1"/><g transform="translate(35.5,3.5) scale(.22)" fill="none" stroke="#111" stroke-width="3">${specific[label]}</g>`;
   /* 비슷한 낱알은 해당 작물의 이삭이나 꼬투리를 작은 안내 그림으로 덧붙인다. */
   const grainBadge={
     '보리':'<path d="M25 43 V8 M25 15 L14 6 M25 21 L12 13 M25 27 L12 20 M25 15 L36 6 M25 21 L38 13 M25 27 L38 20"/>',
     '현미':'<path d="M25 43 Q26 22 18 8 M23 20 Q14 14 11 10 M24 25 Q34 19 38 13 M25 30 Q15 25 12 21 M25 34 Q35 29 39 23"/><circle cx="10" cy="9" r="2"/><circle cx="39" cy="12" r="2"/>',
     '수수':'<path d="M25 43 V25 M25 25 Q15 21 13 14 M25 25 Q35 21 37 14 M25 25 V9"/><circle cx="13" cy="12" r="4"/><circle cx="25" cy="8" r="4"/><circle cx="37" cy="12" r="4"/><circle cx="20" cy="19" r="4"/><circle cx="30" cy="19" r="4"/>',
     '기장':'<path d="M25 43 Q26 23 15 8 M22 22 L13 17 M24 26 L33 20 M20 17 L14 12 M23 22 L29 15"/><circle cx="12" cy="17" r="2"/><circle cx="33" cy="20" r="2"/><circle cx="29" cy="15" r="2"/>',
     '조':'<path d="M25 43 V25 M25 26 Q15 20 20 6 Q25 1 30 6 Q35 20 25 26 Z M21 9 H29 M20 14 H30 M21 19 H29"/>',
     '콩':'<path d="M25 43 V19 M25 26 Q13 26 12 16 Q22 15 25 26 M25 22 Q36 21 37 11 Q27 11 25 22 M18 31 Q11 31 12 38 Q18 42 22 35 Z M30 29 Q38 28 38 36 Q33 40 29 35 Z"/>'
   };
   if(kind==='잡곡'&&grainBadge[label])drawing+=`<circle cx="41" cy="9" r="9" fill="white" stroke="#333" stroke-width="1"/><g transform="translate(35.5,3.5) scale(.22)" fill="none" stroke="#111" stroke-width="3">${grainBadge[label]}</g>`;
 }

 return `<g ${line}>${base}${item||subject?'':marks[i%6]}</g>${drawing}`;
}
/* 문항에서 구별한 날짜·사람·자리의 의미를 그림에도 표시한다. */
function gedCountSlotInfo(action,r){
 let title='차례',label=i=>String(i+1);
 if(action.includes('일 동안')){title='날짜';label=i=>`${i+1}일째`;}
 else if(action.includes('주 동안')){title='주차';label=i=>`${i+1}주째`;}
 else if(action.includes('교시 동안')){title='교시';label=i=>`${i+1}교시`;}
 else if(action.includes('친구에게')){title='받는 사람';label=i=>`친구${i+1}`;}
 else if(action.includes('손님에게')){title='받는 사람';label=i=>`손님${i+1}`;}
 else if(action.includes('아래에서부터')){title='아래→위';label=i=>`${i+1}층`;}
 else if(action.includes('위에서부터'))title='위→아래';
 else if(action.includes('왼쪽부터'))title='왼쪽→';
 return {title,vertical:title==='위→아래'||title==='아래→위',labels:Array.from({length:r},(_,i)=>label(title==='아래→위'?r-1-i:i))};
}
function gedCountFigure(scene,n,r,ordered,action,studentGrid=false){
 const cellW=82, columns=studentGrid?(n===4?2:Math.min(n,3)):n;
 let width=columns*cellW+12;
 const extraY=studentGrid&&n>columns?86:0;
 const cells=scene.items.slice(0,n).map((label,i)=>{
  let caption=`<text x="37" y="${scene.v5?73:69}" text-anchor="middle" font-family="sans-serif" font-size="${label.length>5?11:13}" fill="#111">${label}</text>`;
  if(scene.v5&&label.length>=7){let cut=label.lastIndexOf(' ',Math.ceil(label.length/2));if(cut<2)cut=Math.ceil(label.length/2);const a=label.slice(0,cut).trim(),b=label.slice(cut).trim();caption=`<text x="37" y="62" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#111">${a}</text><text x="37" y="74" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#111">${b}</text>`;}
  const iconTransform=scene.v5&&label.length>=7?'translate(15,2) scale(.88)':'translate(12,3)';
  return `<g transform="translate(${10+(i%columns)*cellW},${5+Math.floor(i/columns)*86})"><rect x="0" y="0" width="74" height="78" rx="3" fill="white" stroke="#888"/><g transform="${iconTransform}">${gedCountIcon(scene,label,scene.iconIndices?scene.iconIndices[i]:i)}</g>${caption}</g>`;
 }).join('');
 const info=action?gedCountSlotInfo(action,r):{title:'순서',labels:Array.from({length:r},(_,i)=>String(i+1))};
 const vertical=ordered&&!!info.vertical;
 const S=studentGrid?1.22:1,itemsBottom=5+Math.ceil(n/columns)*86;
 /* 학생 화면의 자리 그림은 한 줄에 2칸까지 : 3칸이면 전체 폭이 431로 넓어져 휴대폰에서 그림 이름이 9px 아래로 줄어든다 */
 const LN='#3a3a3a',pal=['#f4a3a3','#9fc5ee','#a8d8a8','#f6cf7a','#c9b3e8','#f9b88a'];
 let slots='',height=(ordered?128:90)+extraY,needW=0;
 const itemsW=columns*cellW+12;
 if(ordered&&!action){
   /* 순서지 : 번호 칸이 그려진 종이 (접힌 모서리 · 점선 칸 · 큰 번호) */
   const slotCols=studentGrid?Math.min(r,2):r,rows=Math.ceil(r/slotCols);
   const bw=Math.round(72*S),bh=Math.round(50*S),gap=Math.round(10*S);
   const sw=slotCols*bw+(slotCols+1)*gap,sh=Math.round(34*S)+rows*(bh+gap)+gap;
   needW=sw;height=itemsBottom+10+sh+8;
   const px=Math.max(10,Math.round((Math.max(itemsW,sw+20)-sw)/2)),py=itemsBottom+10;
   slots=`<g><path d="M${px} ${py} H${px+sw-18} L${px+sw} ${py+18} V${py+sh} H${px} Z" fill="#fffdf4" stroke="${LN}" stroke-width="1.7" stroke-linejoin="round"/><path d="M${px+sw-18} ${py} V${py+18} H${px+sw}" fill="#ece3c8" stroke="${LN}" stroke-width="1.5" stroke-linejoin="round"/><text x="${px+gap}" y="${py+Math.round(24*S)}" font-family="sans-serif" font-size="${Math.round(16*S)}" font-weight="700" fill="#111">순서지</text>`
     +info.labels.map((label,i)=>{const x=px+gap+(i%slotCols)*(bw+gap),y=py+Math.round(34*S)+Math.floor(i/slotCols)*(bh+gap);return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="#fff" stroke="#666" stroke-width="1.6" stroke-dasharray="5 3"/><text x="${x+bw/2}" y="${y+bh/2+7*S}" text-anchor="middle" font-family="sans-serif" font-size="${Math.round(22*S)}" font-weight="700" fill="#9aa3ad">${label}</text>`;}).join('')+`</g>`;
 }else if(ordered){
   const kind=action.includes('화분')&&action.includes('심는')?'pot':action.includes('화병')?'vase':action.includes('깃대')?'flag':action.includes('반찬 칸')?'tray':action.includes('통에')?'jar':action.includes('받침대')?'stand':info.title==='받는 사람'?'person':info.title==='날짜'||info.title==='주차'||info.title==='교시'?'calendar':vertical?'shelf':'board';
   const shapes={
     pot:()=>`<ellipse cx="50" cy="76" rx="30" ry="3.5" fill="#000" opacity=".1" stroke="none"/><path d="M22 36 H78 L71 70 Q50 77 29 70 Z" fill="#f1d3b5"/><path d="M33 42 L36 66 M46 43 V70 M58 43 L57 70 M69 42 L65 65" stroke="#c99a6c" stroke-width="1.1" fill="none"/><rect x="13" y="24" width="74" height="15" rx="3.5" fill="#e4b98f"/><path d="M13 31 H87" stroke="#c99a6c" stroke-width="1" fill="none"/><ellipse cx="50" cy="24.5" rx="35" ry="4.5" fill="#7a5a3c"/><circle cx="36" cy="24" r="1.2" fill="#a98462" stroke="none"/><circle cx="52" cy="25.5" r="1.2" fill="#a98462" stroke="none"/><circle cx="64" cy="23.8" r="1.2" fill="#a98462" stroke="none"/>`,
     vase:()=>`<ellipse cx="50" cy="77" rx="24" ry="3" fill="#000" opacity=".1" stroke="none"/><path d="M39 10 H61 L59 20 Q57 27 66 36 Q82 52 74 67 Q70 75 50 75 Q30 75 26 67 Q18 52 34 36 Q43 27 41 20 Z" fill="#d6e6f7"/><ellipse cx="50" cy="10" rx="11.5" ry="3.2" fill="#fff"/><path d="M30 50 Q50 58 70 50 M27 59 Q50 67 73 59" stroke="#5b7fb0" stroke-width="1.4" fill="none"/><path d="M36 46 Q30 56 35 66" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M44 36 Q50 40 56 36" stroke="#5b7fb0" stroke-width="1.2" fill="none"/>`,
     flag:(i,rr)=>`<path d="M16 ${i===0?0:-4} V${i===rr-1?50:60}" stroke="#666" stroke-width="3" fill="none" stroke-linecap="round"/>${i===0?'<circle cx="16" cy="3" r="4.5" fill="#f2c94c"/>':''}${i===rr-1?'<rect x="6" y="50" width="20" height="5" rx="2" fill="#aab0b8"/>':''}<path d="M19 8 C33 3 45 13 59 8 C73 3 81 9 90 7 L81 21 L90 35 C81 37 73 32 59 37 C45 42 33 32 19 37 Z" fill="${pal[i%pal.length]}"/><path d="M34 6 V34 M52 9 V38" stroke="#000" stroke-width=".8" opacity=".18" fill="none"/>`,
     tray:()=>`<rect x="5" y="9" width="90" height="64" rx="11" fill="#c9d1db"/><rect x="9" y="13" width="82" height="56" rx="8" fill="#eef1f5"/><rect x="14" y="18" width="35" height="25" rx="7" fill="#fff"/><rect x="53" y="18" width="33" height="25" rx="7" fill="#fff"/><rect x="14" y="47" width="21" height="17" rx="6" fill="#fff"/><rect x="39" y="47" width="21" height="17" rx="6" fill="#fff"/><rect x="64" y="47" width="22" height="17" rx="6" fill="#fff"/><path d="M18 23 Q22 21 30 21 M57 23 Q60 21 66 21" stroke="#cdd5df" stroke-width="1.6" fill="none"/>`,
     jar:()=>`<ellipse cx="50" cy="77" rx="28" ry="3" fill="#000" opacity=".1" stroke="none"/><rect x="25" y="5" width="50" height="11" rx="2.5" fill="#c9ccd1"/><path d="M31 5 V16 M37 5 V16 M43 5 V16 M49 5 V16 M55 5 V16 M61 5 V16 M67 5 V16" stroke="#9aa0a8" stroke-width="1" fill="none"/><rect x="29" y="16" width="42" height="6" fill="#e8edf2"/><path d="M26 22 H74 Q80 28 80 36 V65 Q80 76 69 76 H31 Q20 76 20 65 V36 Q20 28 26 22 Z" fill="#e6f1f7"/><rect x="30" y="38" width="40" height="23" rx="3" fill="#fffbe8"/><path d="M36 46 H64 M36 53 H56" stroke="#9aa3ad" stroke-width="1.4" fill="none"/><path d="M26 32 V66" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>`,
     stand:()=>`<ellipse cx="50" cy="78" rx="38" ry="2.5" fill="#000" opacity=".1" stroke="none"/><rect x="12" y="12" width="76" height="10" rx="2.5" fill="#f3e3c2"/><rect x="19" y="22" width="62" height="6" fill="#d9c18f"/><path d="M31 28 H69 L65 62 H35 Z" fill="#efe6d2"/><path d="M42 30 L40 61 M50 30 V61 M58 30 L60 61" stroke="#cdb98e" stroke-width="1.2" fill="none"/><rect x="22" y="62" width="56" height="7" fill="#d9c18f"/><rect x="13" y="69" width="74" height="8" rx="2.5" fill="#f3e3c2"/>`,
     person:i=>`<path d="M16 78 Q16 55 50 55 Q84 55 84 78 Z" fill="${pal[(i+1)%pal.length]}"/><path d="M41 55 L50 68 L59 55 Z" fill="#fff"/><rect x="44" y="45" width="12" height="11" fill="#f6d2b0"/><circle cx="50" cy="30" r="18" fill="#f9dcc0"/><path d="M31 29 Q33 8 50 9 Q67 8 69 29 Q61 20 50 21 Q40 20 31 29 Z" fill="${['#5a4636','#2f2a26','#8a5a2b','#3b2a20'][i%4]}"/><circle cx="43" cy="33" r="1.9" fill="#333" stroke="none"/><circle cx="57" cy="33" r="1.9" fill="#333" stroke="none"/><path d="M44 40 Q50 45 56 40" fill="none" stroke-width="1.4"/><circle cx="38" cy="38" r="2.6" fill="#f7a8a0" opacity=".6" stroke="none"/><circle cx="62" cy="38" r="2.6" fill="#f7a8a0" opacity=".6" stroke="none"/>`,
     calendar:()=>`<rect x="9" y="9" width="82" height="66" rx="5" fill="#fff"/><path d="M9 14 Q9 9 14 9 H86 Q91 9 91 14 V27 H9 Z" fill="#f4a3a3"/><rect x="26" y="3" width="5" height="13" rx="2.5" fill="#666"/><rect x="47.5" y="3" width="5" height="13" rx="2.5" fill="#666"/><rect x="69" y="3" width="5" height="13" rx="2.5" fill="#666"/><path d="M13 40 H87 M13 53 H87 M13 65 H87 M33 29 V71 M54 29 V71 M74 29 V71" stroke="#c4c9d0" stroke-width="1.2" fill="none"/><rect x="34" y="41" width="19" height="11" fill="#ffe8a3" stroke="none"/>`,
     shelf:()=>`<rect x="9" y="0" width="82" height="45" fill="#efe4d0"/><path d="M9 0 H91 V9 H9 Z" fill="#000" opacity=".06" stroke="none"/><rect x="3" y="0" width="7" height="54" fill="#cda877"/><rect x="90" y="0" width="7" height="54" fill="#cda877"/><rect x="3" y="45" width="94" height="9" rx="1.5" fill="#d9b787"/><path d="M12 49.5 H38 M50 49.5 H86" stroke="#b98d63" stroke-width="1" fill="none"/>`
   };
   const boards=[
     `<rect x="7" y="5" width="86" height="52" rx="3.5" fill="#c9cfd6"/><rect x="11" y="9" width="78" height="44" rx="1.5" fill="#fff"/><path d="M18 20 Q40 16 62 20 M18 30 Q44 26 70 30" stroke="#d3d8de" stroke-width="1.5" fill="none"/><rect x="20" y="57" width="60" height="5" rx="1.5" fill="#9aa3ad"/><rect x="28" y="57.5" width="12" height="3" rx="1" fill="#e0575b" stroke="none"/><rect x="46" y="57.5" width="12" height="3" rx="1" fill="#3a74d8" stroke="none"/><path d="M26 62 L18 78 M74 62 L82 78 M38 62 V76 M62 62 V76" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
     `<rect x="7" y="5" width="86" height="56" rx="3.5" fill="#b98a58"/><rect x="12" y="10" width="76" height="46" rx="1.5" fill="#e3bf8b"/><circle cx="24" cy="46" r="1" fill="#c79f6a" stroke="none"/><circle cx="40" cy="20" r="1" fill="#c79f6a" stroke="none"/><circle cx="70" cy="48" r="1" fill="#c79f6a" stroke="none"/><circle cx="78" cy="24" r="1" fill="#c79f6a" stroke="none"/><rect x="30" y="26" width="26" height="19" rx="1.5" fill="#fff" transform="rotate(-4 43 35)"/><path d="M35 33 H51 M35 38 H47" stroke="#c4c9d0" stroke-width="1.3" fill="none" transform="rotate(-4 43 35)"/><circle cx="17" cy="15" r="2.6" fill="#e0575b"/><circle cx="83" cy="15" r="2.6" fill="#3a74d8"/><path d="M30 61 L24 78 M70 61 L76 78" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
     `<rect x="7" y="5" width="86" height="54" rx="3" fill="#b9824a"/><rect x="12" y="10" width="76" height="44" rx="1.5" fill="#4e6b58"/><path d="M20 22 H46 M20 32 H60" stroke="#e8efe9" stroke-width="1.4" opacity=".55" fill="none" stroke-linecap="round"/><rect x="18" y="59" width="64" height="4" rx="1.5" fill="#8a5d33"/><rect x="26" y="59.5" width="9" height="2.6" rx="1" fill="#fff" stroke="none"/><path d="M24 63 L16 78 M76 63 L84 78 M50 63 V77" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
     `<path d="M10 8 H90 V50 H10 Z" fill="#dbe9f7"/><rect x="10" y="8" width="80" height="12" fill="#5b8fd0"/><path d="M18 14 H42" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="16" y="26" width="68" height="18" rx="2" fill="#fff"/><path d="M22 32 H58 M22 38 H48" stroke="#c4c9d0" stroke-width="1.4" fill="none"/><path d="M28 50 V78 M72 50 V78 M22 78 H34 M66 78 H78" stroke-width="3" fill="none" stroke-linecap="round"/>`];
   const boardVariant=Array.from(scene.name).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%boards.length;
   if(kind==='board')shapes.board=()=>boards[boardVariant];
   const dim={flag:[100,56],shelf:[100,56]}[kind]||[100,80];
   const sc=vertical&&dim[1]>56?0.7:1,k=S*sc,cw=dim[0]*k,ch=dim[1]*k;
   const title=kind==='board'?'순서판 · '+info.title:info.title,tfs=Math.round(13*S);
   const y0=itemsBottom+22;
   let body='';
   if(vertical){
     const step=Math.round(ch+10*S),labW=Math.round(64*S);
     needW=cw+labW;height=y0+r*step+8;
     const fw=Math.max(itemsW,needW+20),x0=Math.round((fw-needW)/2);
     body=info.labels.map((label,i)=>{const y=y0+i*step;
       return `<g class="count-placement" data-placement="${kind}" data-variant="${kind==='board'?boardVariant:0}" transform="translate(${x0},${y}) scale(${k})" fill="none" stroke="${LN}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${shapes[kind](i,r)}</g><text x="${x0+cw+10}" y="${y+ch/2+5}" font-family="sans-serif" font-size="${Math.round(15*S)}" font-weight="700" fill="#111">${label}</text>`;}).join('');
   }else{
     const slotCols=studentGrid?Math.min(r,2):r,rows=Math.ceil(r/slotCols),PW=Math.round(112*S),RH=Math.round(ch+34*S);
     needW=slotCols*PW;height=y0+rows*RH+4;
     const fw=Math.max(itemsW,needW+20),x0=Math.round((fw-needW)/2);
     body=info.labels.map((label,i)=>{const x=x0+(i%slotCols)*PW+Math.round((PW-cw)/2),y=y0+Math.floor(i/slotCols)*RH;
       return `<g class="count-placement" data-placement="${kind}" data-variant="${kind==='board'?boardVariant:0}" transform="translate(${x},${y}) scale(${k})" fill="none" stroke="${LN}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${shapes[kind](i,r)}</g><text x="${x+cw/2}" y="${y+ch+Math.round(18*S)}" text-anchor="middle" font-family="sans-serif" font-size="${Math.round(15*S)}" font-weight="700" fill="#111">${label}</text>`;}).join('');
   }
   slots=`<text x="10" y="${itemsBottom+14}" font-family="sans-serif" font-size="${tfs}" font-weight="700" fill="#333">${title}</text>`+body;
 }
 width=Math.max(width,needW+20);
 const offItems=Math.round((width-itemsW)/2);
 return `<div class="fig"><svg class="count-figure" data-count="${n}" style="max-width:100%;height:auto" viewBox="0 0 ${width} ${height}" width="${width}" role="img" aria-label="${scene.name} ${n}${scene.unit}${ordered?', '+(action?info.title:'순서')+' 칸 '+r+'개':''}" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${offItems},0)">${cells}</g>${slots}</svg></div>`;
}

var GED_UNITS=(function(){
  const{nf,par,xm,ym,tail,tex,pr,rnd,pick,nz,CIRC,sqrtTex,sqrtTxt,shuffle,shuffleWith,mulberry,term,poly,
    numChoices,stepChoices,pickChoices,coordChoices,planeSVG,synthSVG,numlineSVG,divSVG,mapSVG,NAVY,RED,GREEN,GREY}=GS;
  const fig=svg=>`<div class="fig">${svg}</div>`;
/* 명제 16번용 문장 모음 — 역·대우·부정에 쓰는 '앞이면 뒤이다' 짝들 (기출 : x=n→x²=n², 정삼각형→이등변삼각형, 평행사변형→사다리꼴, 배수 …) */
function GED_IMPLY_POOL(){
  const C=(c,e)=>({c,e}),M=(a,b)=>C(tex(a)+'이면',tex(b)+'이다');
  const out=[];
  [2,3,4,5,6,7].forEach(n=>[2,3].forEach(k=>out.push({p:M(`x=${n}`,`x=${n}`),q:M(`x^${k}=${n**k}`,`x^${k}=${n**k}`),np:M(`x\\ne ${n}`,`x\\ne ${n}`),nq:M(`x^${k}\\ne ${n**k}`,`x^${k}\\ne ${n**k}`)})));
  [[3,1],[5,2],[4,0],[6,3],[7,2],[5,1],[8,4]].forEach(([m,m2])=>out.push({p:M(`x>${m}`,`x>${m}`),q:M(`x>${m2}`,`x>${m2}`),np:M(`x\\le ${m}`,`x\\le ${m}`),nq:M(`x\\le ${m2}`,`x\\le ${m2}`)}));
  [[4,2],[6,2],[6,3],[8,4],[9,3],[10,5],[12,6],[10,2],[12,3]].forEach(([a,b])=>out.push({p:C(`a가 ${a}의 배수이면`,`a는 ${a}의 배수이다`),q:C(`a가 ${b}의 배수이면`,`a는 ${b}의 배수이다`),np:C(`a가 ${a}의 배수가 아니면`,`a는 ${a}의 배수가 아니다`),nq:C(`a가 ${b}의 배수가 아니면`,`a는 ${b}의 배수가 아니다`)}));
  const jos=w=>{const c=w.charCodeAt(w.length-1);return(c>=0xAC00&&c<=0xD7A3&&((c-0xAC00)%28)===0)?'가':'이';};
  [['정삼각형','이등변삼각형'],['정사각형','직사각형'],['정사각형','마름모'],['직사각형','평행사변형'],['마름모','평행사변형'],['평행사변형','사다리꼴'],['정사각형','사다리꼴']].forEach(([a,b])=>
    out.push({p:C(`${a}이면`,`${a}이다`),q:C(`${b}이면`,`${b}이다`),np:C(`${a}${jos(a)} 아니면`,`${a}${jos(a)} 아니다`),nq:C(`${b}${jos(b)} 아니면`,`${b}${jos(b)} 아니다`)}));
  out.push({p:C('두 삼각형이 합동이면','두 삼각형은 합동이다'),q:C('두 삼각형의 넓이가 같으면','두 삼각형의 넓이는 같다'),np:C('두 삼각형이 합동이 아니면','두 삼각형은 합동이 아니다'),nq:C('두 삼각형의 넓이가 같지 않으면','두 삼각형의 넓이는 같지 않다')});
  out.push({p:C('비가 오면','비가 온다'),q:C('땅이 젖으면','땅이 젖는다'),np:C('비가 오지 않으면','비가 오지 않는다'),nq:C('땅이 젖지 않으면','땅이 젖지 않는다')});
  return out;
}
/* '명제 고르기' 문장 모음 (v:2) — 2026-2회 16번 <보기> 의 네 갈래(계산식 · 도형 / 크다·작다 · 느낌)만 늘린다.
   수의 성질(짝수·배수·약수·소수)은 기출 15·16번(집합·진리집합·역)에 나온 말만 쓴다. 문자 x 가 든 식이나 질문·명령문은 기출에 없어 넣지 않는다.
   calc·num·shape·fact = 명제 [문장, 참?1:0] · size·feel = 명제가 아닌 문장. 배열을 고치면 같은 문제 번호라도 다른 문제가 되므로, 고칠 때는 버전(v)을 올리고 옛 배열을 남길 것. */
const GED_PROP_POOL={
  calc:[['2+3=5',1],['1+1=3',0],['4+5=9',1],['6+8=14',1],['7-3=4',1],['9-4=5',1],['3\\times4=12',1],['5\\times5=25',1],['10\\div2=5',1],
    ['3+3=7',0],['8+7=16',0],['12-5=6',0],['20-8=11',0],['6\\times3=20',0],['2\\times7=15',0],['9\\div3=2',0],['5>3',1],['8<10',1],['2>7',0]].map(([t,ok])=>[tex(t),ok]),
  num:[['4는 짝수이다.',1],['10은 홀수이다.',0],['12는 5의 배수이다.',0],['7은 소수이다.',1],['9는 홀수이다.',1],['15는 짝수이다.',0],['25는 짝수이다.',0],['8은 홀수이다.',0],
    ['20은 4의 배수이다.',1],['18은 6의 배수이다.',1],['21은 7의 배수이다.',1],['100은 10의 배수이다.',1],['14는 3의 배수이다.',0],
    ['3은 12의 약수이다.',1],['5는 16의 약수이다.',0],['2는 소수이다.',1],['11은 소수이다.',1],['9는 소수이다.',0]],
  shape:[[`삼각형의 세 내각의 크기의 합은 ${tex('360^\\circ')}이다.`,0],['정사각형의 네 변의 길이는 모두 같다.',1],
    [`삼각형의 세 내각의 크기의 합은 ${tex('180^\\circ')}이다.`,1],[`사각형의 네 내각의 크기의 합은 ${tex('360^\\circ')}이다.`,1],[`사각형의 네 내각의 크기의 합은 ${tex('180^\\circ')}이다.`,0],
    [`정삼각형의 한 내각의 크기는 ${tex('60^\\circ')}이다.`,1],[`정사각형의 한 내각의 크기는 ${tex('60^\\circ')}이다.`,0],[`직각의 크기는 ${tex('90^\\circ')}이다.`,1],[`직각의 크기는 ${tex('100^\\circ')}이다.`,0],
    ['정삼각형의 세 변의 길이는 모두 같다.',1],['마름모의 네 변의 길이는 모두 같다.',1],['직사각형의 네 각의 크기는 모두 같다.',1],
    ['정삼각형은 이등변삼각형이다.',1],['이등변삼각형은 정삼각형이다.',0],['정사각형은 직사각형이다.',1],['직사각형은 정사각형이다.',0],['정사각형은 마름모이다.',1],
    ['마름모는 평행사변형이다.',1],['평행사변형은 사다리꼴이다.',1],['사각형의 꼭짓점은 4개이다.',1],['삼각형의 변은 4개이다.',0]],
  fact:[['서울은 대한민국의 수도이다.',1],['한 시간은 60분이다.',1]],
  size:['10은 큰 수이다.','3은 작은 수이다.','30은 큰 수이다.','50은 큰 수이다.','100은 큰 수이다.','1000은 큰 수이다.','1은 작은 수이다.','2는 작은 수이다.','5는 작은 수이다.','7은 작은 수이다.','0.1은 작은 수이다.',
    '넓이가 10인 사각형은 작다.','한 변의 길이가 5인 정사각형은 크다.'],
  feel:['잔치국수는 맛있다.','수학은 재미있다.','오늘은 날씨가 좋다.','그 사람은 키가 크다.','이 꽃은 예쁘다.','여름은 덥다.',
    '김치찌개는 맛있다.','된장찌개는 맛있다.','비빔밥은 맛있다.','떡볶이는 맛있다.','수박은 맛있다.','커피는 향기가 좋다.',
    '장미꽃은 예쁘다.','벚꽃은 아름답다.','한라산은 아름답다.','가을 하늘은 아름답다.','강아지는 귀엽다.','고양이는 귀엽다.','이 옷은 멋있다.',
    '수학은 어렵다.','영어는 어렵다.','이 문제는 쉽다.','이 책은 재미있다.','이 영화는 재미있다.','축구는 재미있다.','등산은 재미있다.','독서는 즐겁다.','이 가방은 무겁다.','우리 동네는 살기 좋다.']
};
/* 필요·충분조건 판별용 짝 (a:0 충분 · 1 필요 · 2 필요충분) */
function GED_NECSUFF_POOL(){
  const out=[];
  [2,3,4,5,6].forEach(c=>{out.push({p:tex(`x=${c}`),q:tex(`x^2=${c*c}`),a:0},{p:tex(`x^2=${c*c}`),q:tex(`x=${c}`),a:1},{p:tex(`x=${c}`),q:tex(`${c}x=${c*c}`),a:2},{p:tex(`x+1=${c+1}`),q:tex(`x=${c}`),a:2});});
  [[2,0],[3,1],[5,2],[4,1],[6,3]].forEach(([m,m2])=>out.push({p:tex(`x>${m}`),q:tex(`x>${m2}`),a:0},{p:tex(`x>${m2}`),q:tex(`x>${m}`),a:1}));
  [[4,2],[6,3],[8,4],[10,5],[6,2],[12,6]].forEach(([a,b])=>out.push({p:`a는 ${a}의 배수`,q:`a는 ${b}의 배수`,a:0},{p:`a는 ${b}의 배수`,q:`a는 ${a}의 배수`,a:1}));
  return out;
}
  /* 직선과 원(13번 접점 유형) : 직선 x=k(또는 y=k)와 원의 중심 c0(=중심의 x 또는 y), 반지름 r 에서 k 를 묻는 갈래 — 기출 13번(2026-1·2)·11번(2024-2)
     P    접할 때 자연수 k = c0+r (c0−r≤0<c0+r 이어야 접선 둘 중 자연수가 하나로 정해진다) — x=k · y=k 모두
     Tmax 접할 때 k 의 최댓값 = c0+r   ·  Tmin 접할 때 k 의 최솟값 = c0−r   (접선이 둘이므로 그 중 큰/작은 값 — 늘 가능)
     R    서로 다른 두 점에서 만날 때 정수(자연수) k 의 최댓값 = c0+r−1   ·  Rm  같은 조건의 최솟값 = c0−r+1   (c0−r<k<c0+r — 늘 가능)
     N    만나지 않을 때 자연수 k 의 최솟값 = c0+r+1 (c0−r≤1 이고 c0+r≥0 일 때만 하나로 정해진다)
     조건이 안 맞는 갈래는 같은 계열의 늘 가능한 갈래로 바꿔 읽는다(P→Tmax · N→Rm). 옛 값('큰 값'·'작은 값'·'양수 k'·'음수 k')은 P 로 읽는다. */
  /* 원점을 지나는 원의 중심 : 반지름이 정수인 것만 — (±3,±4)·(±4,±3) 또는 축 위의 점. 다른 숫자는 부호와 큰 쪽을 지켜 가까운 꼴로 맞춘다 */
  const originCenter=(x,y)=>{
    const a=Math.round(x)||0,b=Math.round(y)||0;
    if(!a&&!b)return[3,4];
    if(!a||!b)return[a,b];
    const big=Math.abs(a)>Math.abs(b);
    return[(a<0?-1:1)*(big?4:3),(b<0?-1:1)*(big?3:4)];
  };
  const TAN_ASK=['접할 때 · 자연수 k','접할 때 · 최댓값','접할 때 · 최솟값','두 점에서 만날 때 · 최댓값','두 점에서 만날 때 · 최솟값','만나지 않을 때 · 최솟값'];
  const TAN_KEY={'P':TAN_ASK[0],'Tmax':TAN_ASK[1],'Tmin':TAN_ASK[2],'R':TAN_ASK[3],'Rm':TAN_ASK[4],'N':TAN_ASK[5]};
  const tanAskNorm=ask=>(!ask||ask==='큰 값'||ask==='작은 값'||ask==='접할 때 · 양수 k'||ask==='접할 때 · 음수 k')?TAN_ASK[0]:ask;
  const tanEff=(c0,r,ask)=>{
    const t=tanAskNorm(ask);
    if(t===TAN_ASK[0])return(c0-r<=0&&c0+r>=1)?'P':'Tmax';
    if(t===TAN_ASK[1])return'Tmax';
    if(t===TAN_ASK[2])return'Tmin';
    if(t===TAN_ASK[3])return'R';
    if(t===TAN_ASK[4])return'Rm';
    return(c0-r<=1&&c0+r>=0)?'N':'Rm';
  };
  /* 조사 고르기 : 앞말 끝 글자에 받침이 있으면 withB(이/을), 없으면 noB(가/를).  4명이 · 4개가 · 3권을 · 2가지를 */
  const josa=(w,withB,noB)=>{const c=String(w).slice(-1).charCodeAt(0)-0xAC00;return(c>=0&&c<11172&&c%28)?withB:noB;};
  const quadName=(x,y)=>x>0&&y>0?1:(x<0&&y>0?2:(x<0&&y<0?3:(x>0&&y<0?4:0)));
  const lineTex=(a,b)=>`y=${a===1?'':(a===-1?'-':nf(a))}x${tail(b)}`;

  /* ──────────────────────────────────────────────────────────────
     삼차 · 사차방정식의 한 근 (8번) — 두 유형이 나눠 쓰는 공통 생성기
     삼차는 2026-1회 9번처럼 ${x^2} 항이 있는 꼴도 낼 수 있다.
     ────────────────────────────────────────────────────────────── */
  function buildRootDeg(p,deg){
    const r=Math.max(1,Math.min(3,p.r)),a=p.a;
    if(deg==='사차'){
      const c=-(r**4+a*r*r);
      const eq=`x^4+ax^2${tail(c)}=0`;const ch=numChoices(a);
      return{q:`사차방정식 ${tex(eq)}의 한 근이 ${tex(nf(r))}일 때, 상수 ${tex('a')}의 값은?`,
        choices:ch.list,ans:ch.ans,answerTex:nf(a),
        sol:[`${tex('x')} 자리에 ${tex(nf(r))}을 넣습니다 : ${tex(`${nf(r)}^4+a\\times ${nf(r)}^2${tail(c)}=0`)}`,
          `거듭제곱을 먼저 계산합니다 : ${tex(`${nf(r)}^4=${nf(r**4)}`)}, ${tex(`${nf(r)}^2=${nf(r*r)}`)}`,
          `${tex(`${nf(r**4)}+${nf(r*r)}a${tail(c)}=0`)} → ${tex(`${nf(r*r)}a=${nf(-(r**4+c))}`)} → ${tex('a='+nf(a))}`]};
    }
    const withSq=(p.form||'').indexOf('x²')>=0;
    const c=withSq?-(r**3+r*r+a*r):-(r**3+a*r);
    const eq=withSq?`x^3+x^2+ax${tail(c)}=0`:`x^3+ax${tail(c)}=0`;
    const ch=numChoices(a);
    const head=withSq?`${tex(`${nf(r)}^3+${nf(r)}^2+a\\times ${nf(r)}${tail(c)}=0`)}`:`${tex(`${nf(r)}^3+a\\times ${nf(r)}${tail(c)}=0`)}`;
    const left=withSq?r**3+r*r:r**3;
    return{q:`삼차방정식 ${tex(eq)}의 한 근이 ${tex(nf(r))}일 때, 상수 ${tex('a')}의 값은?`,
      choices:ch.list,ans:ch.ans,answerTex:nf(a),
      sol:[`${tex('x')} 자리에 ${tex(nf(r))}을 넣습니다 : ${head}`,
        `거듭제곱을 먼저 계산합니다 : ${tex(`${nf(r)}^3=${nf(r**3)}`)}${withSq?`, ${tex(`${nf(r)}^2=${nf(r*r)}`)}`:''}`,
        `${tex(`${nf(left)}+${nf(r)}a${tail(c)}=0`)} → ${tex(`${nf(r)}a=${nf(-(left+c))}`)} → ${tex('a='+nf(a))}`]};
  }

  /* ──────────────────────────────────────────────────────────────
     핵심 점 찍기(p1) — 세 함수의 '그 점'에 ○ 하는 연습
     실전 문항이 세 종류를 고르게 섞도록, 종류를 한 바퀴씩 섞어 꺼내는 주머니(bag)를 쓴다.
     (그냥 무작위로 뽑으면 12문항 중 한 종류가 1~2문항뿐인 장이 자주 나온다)
     ────────────────────────────────────────────────────────────── */
  const KP_KINDS=['무리함수 시작점','유리함수 점근선 교점','이차함수 최대·최소 점'];
  const KP_CODE={'무리함수 시작점':'irr','유리함수 점근선 교점':'rat','이차함수 최대·최소 점':'quad'};
  let kpBag=[],kpLast='';
  const kpNextKind=list=>{
    if(list.length===1)return list[0];
    if(!kpBag.length||kpBag.some(k=>list.indexOf(k)<0)){kpBag=shuffle(list);if(kpBag[0]===kpLast)kpBag.push(kpBag.shift());}
    return(kpLast=kpBag.shift());
  };
  /* 이차함수는 '범위가 있는' 최대·최소만 낸다 (2026-10-01 선생님 요청).
     y=±(x−m)²+n 을 lo ≤ x ≤ hi 에서만 굵게 그리고, 묻는 값(최댓값/최솟값)이 되는 점을 찾게 한다.
     후보는 양 끝 두 점 + 꼭짓점(범위 안에 있을 때). 같은 값이 두 곳이면 답이 둘이 되므로 오류로 돌린다. */
  function kpQuad(p){
    const m=Number(p.m),n=Number(p.n),sg=p.shape==='뒤집힌 모양'?-1:1;
    /* 예전 저장본(범위가 없던 판)은 꼭짓점 주변 범위로 읽는다 */
    const lo=p.lo===undefined?m-1:Number(p.lo),hi=p.hi===undefined?m+2:Number(p.hi);
    const ask=p.ask||(sg<0?'최댓값':'최솟값'),isMax=ask==='최댓값';
    if(!Number.isInteger(lo)||!Number.isInteger(hi)||Math.abs(lo)>5||Math.abs(hi)>5)return{err:'범위의 시작과 끝은 −5부터 5까지의 정수로 넣어 주세요.'};
    if(lo>=hi)return{err:'범위 시작이 범위 끝보다 작아야 합니다.'};
    const f=x=>sg*(x-m)**2+n;
    const inside=m>lo&&m<hi;
    const cands=[[lo,f(lo)],[hi,f(hi)]];if(inside)cands.push([m,n]);
    if(cands.some(c=>Math.abs(c[1])>6))return{err:'그래프가 그림(−6~6) 밖으로 나갑니다. 범위를 좁히거나 꼭짓점 y를 바꿔 주세요.'};
    let best=cands[0];for(const c of cands)if(isMax?c[1]>best[1]:c[1]<best[1])best=c;
    if(cands.some(c=>c!==best&&c[1]===best[1]))return{err:`${ask}이 되는 점이 두 곳입니다. 범위를 바꿔 주세요.`};
    return{m,n,sg,lo,hi,ask,isMax,f,inside,cands,best};
  }
  /* 범위는 다양하게 : 꼭짓점이 범위 안(반) / 밖(반), 폭 1~6, 최댓값·최솟값 반반 */
  function kpQuadRand(){
    for(let t=0;t<300;t++){
      const flip=Math.random()<.5,ask=Math.random()<.5?'최솟값':'최댓값',m=rnd(-3,3);
      let lo,hi;
      if(Math.random()<.5){lo=m-rnd(1,3);hi=m+rnd(1,3);}
      else{const w=rnd(1,3);if(Math.random()<.5){lo=m+rnd(0,2);hi=lo+w;}else{hi=m-rnd(0,2);lo=hi-w;}}
      if(lo<-5||hi>5)continue;
      const sq=Math.max((lo-m)**2,(hi-m)**2);
      const nlo=flip?-5+sq:-5,nhi=flip?5:5-sq;if(nlo>nhi)continue;
      const p={m,n:rnd(nlo,nhi),shape:flip?'뒤집힌 모양':'기본',lo,hi,ask};
      if(!kpQuad(p).err)return p;
    }
    return{m:1,n:-3,shape:'기본',lo:-1,hi:2,ask:'최댓값'};
  }
  /* 종류·모양별로 곡선이 창(−6~6) 안에 넉넉히 보이는 범위에서 핵심 점을 고른다. 원점과는 겹치지 않게 둘 다 0이 아닌 수.
     범위·묻는 값(lo·hi·ask)은 이차함수만 쓰지만, 조건 상자 칸이 비지 않도록 다른 종류에도 기본값을 넣어 둔다 */
  function kpRand(opts){
    opts=opts||{};
    const kinds=(opts.kinds||[]).filter(k=>KP_CODE[k]);
    const kind=kpNextKind(kinds.length?kinds:KP_KINDS),code=KP_CODE[kind];
    const view={eq:opts.eq||'식 숨기기',grid:opts.grid||'모눈 있음',write:opts.write||'동그라미만'};
    if(code==='quad')return{kind,...kpQuadRand(),...view};
    const flip=Math.random()<.5;
    let m,n;
    if(code==='irr'){m=nz(-4,2);n=flip?nz(-2,4):nz(-4,2);}
    else{m=nz(-3,3);n=nz(-3,3);}
    return{kind,m,n,shape:flip?'뒤집힌 모양':'기본',lo:-1,hi:2,ask:'최솟값',...view};
  }

  return[
  /* ================================================================
     C0. 좌표 기초 워밍업 (좌표 중심 ★)
     ================================================================ */
  { id:'c1', tag:'기초 1', area:'C0', title:'좌표평면 위의 점 읽기', src:'모든 좌표 문제의 출발점', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['점의 좌표 읽기','x좌표만 읽기','y좌표만 읽기']},{k:'x',label:'점의 x',min:-5,max:5},{k:'y',label:'점의 y',min:-5,max:5}],
    def:{kind:'점의 좌표 읽기',x:3,y:2},
    rand(){return{kind:pick(['점의 좌표 읽기','점의 좌표 읽기','x좌표만 읽기','y좌표만 읽기']),x:nz(-5,5),y:nz(-5,5)};},
    build(p){
      const kind=p.kind||'점의 좌표 읽기';
      // 한 좌표만 읽는 유형 — 읽는 방향을 한 번에 하나씩만 연습시킨다
      if(kind!=='점의 좌표 읽기'){
        const onlyX=kind[0]==='x',v=onlyX?p.x:p.y,ch1=numChoices(v);
        return{q:`그림과 같이 좌표평면 위에 점 ${tex('\\mathrm{P}')}가 있다. 점 ${tex('\\mathrm{P}')}의 ${onlyX?'x':'y'}좌표는?`,
          figure:fig(planeSVG({xmin:-6,xmax:6,ymin:-6,ymax:6,s:34},[{t:'pt',x:p.x,y:p.y,label:'P',guide:true,nolabel:true,r:8}])),
          choices:ch1.list,ans:ch1.ans,answerTex:nf(v),layout:'one',
          sol:[onlyX?`점 P에서 <b>아래(또는 위)로 곧게</b> 내려가 x축과 만나는 눈금을 읽습니다.`
                    :`점 P에서 <b>옆으로 곧게</b> 가서 y축과 만나는 눈금을 읽습니다.`,
            `${onlyX?'x':'y'}좌표는 ${tex(nf(v))} 입니다.`,
            `(x, y) 순서로 쓰면 ${tex(`\\mathrm{P}${pr(p.x,p.y)}`)} 이지만, 이 문제는 ${onlyX?'앞':'뒤'} 숫자 하나만 묻고 있습니다.`]};
      }
      const ch=coordChoices(p.x,p.y);
      const q=`그림과 같이 좌표평면 위에 점 ${tex('\\mathrm{P}')}가 있다. 점 ${tex('\\mathrm{P}')}의 좌표는?`;
      const figure=fig(planeSVG({xmin:-6,xmax:6,ymin:-6,ymax:6,s:34},[{t:'pt',x:p.x,y:p.y,label:'P',guide:true,nolabel:true,r:8}]));
      const sol=[
        `점 P에서 <b>아래(또는 위)로 곧게</b> 내려가 x축과 만나는 눈금을 읽습니다 → ${tex(nf(p.x))}`,
        `점 P에서 <b>옆으로 곧게</b> 가서 y축과 만나는 눈금을 읽습니다 → ${tex(nf(p.y))}`,
        `(x, y) 순서로 쓰면 ${tex(`\\mathrm{P}${pr(p.x,p.y)}`)} 입니다.`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:pr(p.x,p.y),layout:'one'};
    }
  },
  { id:'c2', tag:'기초 2', area:'C0', title:'사분면과 부호', src:'대칭이동(14번)의 밑바탕', coord:true,
    fields:[{k:'x',label:'점의 x',min:-5,max:5},{k:'y',label:'점의 y',min:-5,max:5},{k:'kind',label:'문제 종류',sel:['그대로','x축 대칭','y축 대칭','원점 대칭']}],
    def:{x:-3,y:2,kind:'그대로'},
    rand(){return{x:nz(-5,5),y:nz(-5,5),kind:pick(['그대로','그대로','x축 대칭','y축 대칭','원점 대칭'])};},
    build(p){
      if(p.x===0||p.y===0)return{err:'축 위의 점은 사분면에 속하지 않습니다. 0이 아닌 수를 넣어 주세요.'};
      let X=p.x,Y=p.y,how='';
      if(p.kind==='x축 대칭'){Y=-p.y;how='x축 대칭은 y의 부호만 바꿉니다.';}
      else if(p.kind==='y축 대칭'){X=-p.x;how='y축 대칭은 x의 부호만 바꿉니다.';}
      else if(p.kind==='원점 대칭'){X=-p.x;Y=-p.y;how='원점 대칭은 x, y 둘 다 부호를 바꿉니다.';}
      const qn=quadName(X,Y);
      const names=['제1사분면','제2사분면','제3사분면','제4사분면'];
      const q=p.kind==='그대로'
        ?`점 ${tex(pr(p.x,p.y))}은 제몇 사분면 위의 점인가?`
        :`점 ${tex(pr(p.x,p.y))}을 <b>${p.kind}</b>이동한 점은 제몇 사분면 위의 점인가?`;
      /* 문제 그림에는 '제1~제4' 칸 이름을 적지 않는다 (답이 그림에 보이면 부호로 판단하지 않게 된다) */
      const items=[{t:'pt',x:p.x,y:p.y,label:'P',guide:true,r:8}];
      const figure=fig(planeSVG({xmin:-6,xmax:6,ymin:-6,ymax:6,s:32},items));
      const sol=[
        `점 P${tex(pr(p.x,p.y))}의 부호는 (${p.x>0?'+':'−'}, ${p.y>0?'+':'−'}) 입니다.`,
        ...(how?[how+` → ${tex(pr(X,Y))}, 부호는 (${X>0?'+':'−'}, ${Y>0?'+':'−'})`]:[]),
        `(${X>0?'+':'−'}, ${Y>0?'+':'−'}) 는 <b>${names[qn-1]}</b>입니다.`];
      return{q,figure,choices:names,raw:true,layout:'two',ans:qn-1,sol,answerRaw:names[qn-1]};
    }
  },
  { id:'c3', tag:'기초 3', area:'C0', title:'직선의 그래프 읽기 (기울기와 y절편)', src:'12번 직선의 방정식 밑바탕', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['그래프 읽기','식 세우기']},{k:'a',label:'기울기 a',min:-3,max:3},{k:'b',label:'y절편 b',min:-4,max:4}],
    def:{kind:'그래프 읽기',a:2,b:-1},
    rand(){return{kind:pick(['그래프 읽기','그래프 읽기','식 세우기']),a:nz(-3,3),b:nz(-4,4)};},
    build(p){
      if(p.a===0)return{err:'기울기가 0이면 가로선이 됩니다. 0이 아닌 수를 넣어 주세요.'};
      const a=p.a,b=p.b,f=x=>a*x+b;
      const items=[{t:'fn',f},{t:'pt',x:0,y:b,guide:true,label:'',r:7},{t:'pt',x:1,y:a+b,guide:true,r:7,color:GREEN}];
      const lim=Math.max(5,Math.abs(a+b)+1,Math.abs(b)+1);
      const figure=fig(planeSVG({xmin:-lim,xmax:lim,ymin:-lim,ymax:lim,s:Math.min(34,Math.floor(340/lim))},items));
      if(p.kind==='그래프 읽기'){
        const ans=a+b,ch=numChoices(ans);
        const q=`그림은 일차함수 ${tex('y=ax+b')}의 그래프이다. 두 상수 ${tex('a,\\ b')}에 대하여 ${tex('a+b')}의 값은?`;
        const sol=[
          `직선이 y축과 만나는 눈금(빨간 점)을 읽으면 ${tex(nf(b))} → y절편 ${tex('b='+nf(b))}`,
          `오른쪽으로 1칸 가면(초록 점) y가 ${nf(b)}에서 ${nf(a+b)}로 → ${a>0?'올라가므로':'내려가므로'} 기울기 ${tex('a='+nf(a))}`,
          `따라서 ${tex(`a+b=${par(a)}+${par(b)}=${nf(ans)}`)}`];
        return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
      }
      const correct=lineTex(a,b);
      const ch=pickChoices(correct,[lineTex(b,a),lineTex(-a,b),lineTex(a,-b),lineTex(-a,-b)].filter(s=>s!==correct&&!(b===0&&s===lineTex(a,0))),k=>lineTex(a+k,b));
      const q=`기울기가 ${tex(nf(a))}이고 ${tex('y')}절편이 ${tex(nf(b))}인 직선의 방정식은?`;
      const sol=[`직선의 식은 ${tex('y=(\\text{기울기})x+(y\\text{절편})')} 입니다.`,`기울기 자리에 ${tex(nf(a))}, y절편 자리에 ${tex(nf(b))}를 넣습니다.`,`따라서 ${tex(correct)}`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:correct,layout:'two'};
    }
  },

  /* ================================================================
     P. 그래프의 핵심 점 찍기 — 원점 O 와 '그 점' 두 곳에 ○
     1쪽은 개념(세 함수의 예시 그림), 2쪽부터는 세 종류가 섞인 연습 (pageAfterConcept)
     ================================================================ */
  { id:'p1', tag:'점 찍기', area:'P', title:'그래프의 핵심 점에 동그라미', src:'18번 · 7번의 출발점', coord:true,
    pageAfterConcept:true, qTitle:'동그라미 연습 — 그 점에 ○ (무리·유리함수는 원점 O 도)',
    fields:[{k:'kind',label:'문제 종류',sel:KP_KINDS},
      {k:'m',label:'점의 x (이차: 꼭짓점 x)',min:-4,max:4},{k:'n',label:'점의 y (이차: 꼭짓점 y)',min:-5,max:5},
      {k:'shape',label:'모양',sel:['기본','뒤집힌 모양']},
      {k:'lo',label:'범위 시작 (이차)',min:-5,max:5},{k:'hi',label:'범위 끝 (이차)',min:-5,max:5},
      {k:'ask',label:'묻는 값 (이차)',sel:['최솟값','최댓값']},
      {k:'eq',label:'식',sel:['식 숨기기','식 보이기']},
      {k:'grid',label:'모눈',sel:['모눈 있음','모눈 없음']},
      {k:'write',label:'좌표 쓰기',sel:['동그라미만','좌표도 쓰기']}],
    def:{kind:'무리함수 시작점',m:2,n:1,shape:'기본',lo:-1,hi:2,ask:'최솟값',eq:'식 보이기',grid:'모눈 있음',write:'동그라미만'},
    rand:kpRand,
    /* [새 숫자] : 문제 종류와 보기 설정(식·모눈·좌표 쓰기)은 그대로 두고 점만 바꾼다 */
    reroll(p){return kpRand({kinds:[p.kind],eq:p.eq,grid:p.grid,write:p.write});},
    /* 예제 : 새 학습지 설정의 보기 방식을 따른다 */
    exDef(opts){opts=opts||{};return{...this.def,grid:opts.grid||this.def.grid};},
    build(p){
      const code=KP_CODE[p.kind]||'irr';
      const m=Number(p.m),n=Number(p.n);
      if(!Number.isInteger(m)||!Number.isInteger(n)||Math.abs(m)>5||Math.abs(n)>5)return{err:'점의 x, y는 −5부터 5까지의 정수로 넣어 주세요.'};
      const Q=code==='quad'?kpQuad(p):null;
      if(Q&&Q.err)return{err:Q.err};
      if(!Q&&m===0&&n===0)return{err:'그 점이 원점과 겹칩니다. 점의 x나 y를 0이 아닌 수로 바꿔 주세요.'};
      const tx=Q?Q.best[0]:m,ty=Q?Q.best[1]:n;     // 동그라미 칠 '그 점'
      const rangeTex=Q?tex(`${nf(Q.lo)} \\le x \\le ${nf(Q.hi)}`):'';
      const flip=p.shape==='뒤집힌 모양',grid=p.grid!=='모눈 없음',showEq=p.eq==='식 보이기',write=p.write==='좌표도 쓰기';
      const sg=flip?'-':'';
      const eqS=code==='irr'?`y=${sg}\\sqrt{${xm(m)}}${tail(n)}`
        :code==='rat'?`y=${sg}\\dfrac{2}{${xm(m)}}${tail(n)}`
        :`y=${sg}${m===0?'x^2':`(${xm(m)})^2`}${tail(n)}`;
      const fname=code==='irr'?'무리함수':code==='rat'?'유리함수':'이차함수';
      /* 문제 글은 한 줄로 짧게 — 2단 인쇄에서 그림을 크게 두고도 한 쪽에 4문항(2줄 × 2단)이 들어가도록 */
      const target=code==='irr'?'시작점':code==='rat'?'점근선 교점':`${Q.ask}이 되는 점`;
      const name=target;
      /* 이차함수는 범위를 늘 문제 글에 적는다 — 그림의 굵은 곡선만으로는 끝이 열린 곳인지 헷갈릴 수 있어서 */
      /* 이차함수는 원점 없이 최대·최소 점 하나만 ○ (2026-10-01 선생님 요청) */
      const q=`${fname}${showEq?' '+tex(eqS):''}${Q?` (${rangeTex})`:''} — ${Q?'':'<b>원점 O</b>와 '}<b>${target}</b>에 ○ 하세요.`
        +(write?' 그 점의 좌표도 쓰세요.':'');
      const kfig=svg=>`<div class="fig kpfig">${svg}</div>`;
      const qopt=Q?{lo:Q.lo,hi:Q.hi,target:Q.best}:{};
      const figure=kfig(GS.keyPointSVG(code,m,n,flip,{grid,...qopt}));
      const figAns=kfig(GS.keyPointSVG(code,m,n,flip,{grid,ring:true,...qopt}));
      const go=(v,pos,neg)=>v===0?'':`${v>0?pos:neg}으로 ${nf(Math.abs(v))}칸`;
      const move=[go(m,'오른쪽','왼쪽'),go(n,'위쪽','아래쪽')].filter(Boolean).join(', ');
      const sol=Q?[`굵은 곡선은 ${rangeTex} 에서만 그려져 있습니다. ${Q.inside?`꼭짓점 ${tex(pr(m,n))}이 범위 <b>안</b>에 있으므로 후보는 양 끝과 꼭짓점, 세 곳입니다.`:`꼭짓점 ${tex(pr(m,n))}이 범위 <b>밖</b>에 있으므로 후보는 굵은 곡선의 양 끝, 두 곳뿐입니다.`}`,
        `후보의 높이 : ${Q.cands.map(([x,y])=>tex(`x=${nf(x)} \\rightarrow y=${nf(y)}`)).join(' , ')}`,
        `가장 ${Q.isMax?'높은':'낮은'} 점 ${tex(pr(tx,ty))}이 ${Q.ask}이 되는 점입니다 → ${Q.ask} ${tex(nf(ty))}`]
       :[`먼저 x축과 y축이 만나는 <b>원점 O</b>에 동그라미를 칩니다.`,
        code==='irr'?`곡선이 <b>끊겨 있는 끝</b>, 곧 그래프가 출발하는 자리가 시작점입니다 : ${tex(pr(m,n))}`
        :`세로 점선 ${tex('x='+nf(m))}과 가로 점선 ${tex('y='+nf(n))}이 만나는 자리가 점근선 교점입니다 : ${tex(pr(m,n))}`,
        `원점에서 ${move} 가면 그 점에 닿습니다. 이 칸 수가 그래프가 옮겨 간 만큼입니다.`];
      if(showEq&&!Q)sol.push(`식 ${tex(eqS)}에서도 읽을 수 있습니다 : ${tex('x')} 옆의 수는 부호를 뒤집어 ${tex(nf(m))}, 맨 뒤의 수는 그대로 ${tex(nf(n))}`);
      return{q,figure,figAns,noChoices:true,noBlank:true,choices:[],
        after:write?`<div class="kpw">${name}의 좌표 : ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; , &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</div>`:'',
        answerRaw:`${Q?'':`원점 ${tex('\\mathrm{O}(0,\\ 0)')} 과 `}${name} ${tex(pr(tx,ty))}`,sol};
    }
  },

  /* ================================================================
     영역 A. 다항식과 복소수
     ================================================================ */
  { id:'u1', tag:'1번', area:'A', title:'다항식의 계산', src:'2023~2026 매회 1번',
    fields:[{k:'kind',label:'문제 종류',sel:['A+B (합)','A−B (차)','2A+B','A−2B','A+B (x² 꼴)']},
      {k:'p',label:'A의 최고차 계수',min:1,max:3},{k:'a',label:'A의 x 계수',min:-6,max:6},{k:'q',label:'B의 최고차 계수',min:1,max:3},{k:'b',label:'B의 x 계수',min:-6,max:6}],
    def:{kind:'A+B (합)',p:1,a:4,q:1,b:-2},
    rand(){const kind=pick(['A+B (합)','A+B (합)','A−B (차)','A−B (차)','2A+B','A−2B','A+B (x² 꼴)']);
      let p=rnd(1,2),q=rnd(1,2),a=rnd(-5,5),b=rnd(-5,5);
      if(kind.indexOf('−')>=0){if(p===q)p=q+1;if(a===b)b=a-rnd(1,3);}if(a===0)a=1;if(b===0)b=-2;return{kind,p,a,q,b};},
    build(p){
      // 예전 저장본 호환 : op(+/−) 만 있던 시절의 조건을 kind로 옮긴다
      const kind=p.kind||(p.op==='−'?'A−B (차)':'A+B (합)');
      const mA=kind==='2A+B'?2:1, mB=kind==='A−2B'?2:1, sg=kind.indexOf('−')>=0?-1:1;
      const hi=kind==='A+B (x² 꼴)'?'x^2':'x^3';           // 2022-1회 1번은 x² 다항식으로 출제됨
      const c3=mA*p.p+sg*mB*p.q, c1=mA*p.a+sg*mB*p.b;
      if(c3===0&&c1===0)return{err:'결과가 0이 됩니다. 계수를 바꿔 주세요.'};
      const A=poly([[p.p,hi],[p.a,'x']]),B=poly([[p.q,hi],[p.b,'x']]),res=poly([[c3,hi],[c1,'x']]);
      let off=rnd(0,3);const lo=c1-off;
      const list=[0,1,2,3].map(i=>poly([[c3,hi],[lo+i,'x']]));
      const opTex=kind==='2A+B'?'2A+B':kind==='A−2B'?'A-2B':(sg>0?'A+B':'A-B');
      const q=`두 다항식 ${tex('A='+A)}, ${tex('B='+B)}에 대하여 ${tex(opTex)}는?`;
      const pre=mA>1?`먼저 ${tex('A')}를 2배 : ${tex('2A='+poly([[2*p.p,hi],[2*p.a,'x']]))}`
        :(mB>1?`먼저 ${tex('B')}를 2배 : ${tex('2B='+poly([[2*p.q,hi],[2*p.b,'x']]))}`:'');
      const sol=[...(pre?[pre]:[]),
        `${tex(hi)}끼리 먼저 : ${tex(`${nf(mA*p.p)}${sg>0?'+':'-'}${nf(mB*p.q)}=${nf(c3)}`)} → ${tex(poly([[c3,hi]]))}`,
        `${tex('x')}끼리 다음 : ${tex(`${par(mA*p.a)}${sg>0?'+':'-'}${par(mB*p.b)}=${nf(c1)}`)} → ${tex(c1===0?'0':poly([[c1,'x']]))}`,
        `둘을 붙여 쓰면 ${tex(opTex+'='+res)}`];
      return{q,choices:list,ans:off,sol,answerTex:res,layout:'two'};
    }
  },
  { id:'u2', tag:'2번', area:'A', title:'항등식', src:'2023~2026 매회 2번',
    fields:[{k:'kind',label:'문제 종류',sel:['a+b 구하기','a만 구하기','b만 구하기','곱셈 전개형 (합·차 공식)','곱셈 전개형 (두 일차식)']},
      {k:'p',label:'왼쪽 x 계수',min:-6,max:6},{k:'q',label:'오른쪽 상수항',min:-6,max:6},{k:'lead',label:'x² 계수',min:1,max:3},
      {k:'m',label:'[전개형] 괄호 안 수 m',min:1,max:5},{k:'n',label:'[전개형] 괄호 안 수 n',min:-5,max:5}],
    def:{kind:'a+b 구하기',p:2,q:1,lead:1,m:1,n:-1},
    rand(){const kind=pick(['a+b 구하기','a+b 구하기','a+b 구하기','a만 구하기','b만 구하기','곱셈 전개형 (합·차 공식)','곱셈 전개형 (두 일차식)']);
      let p=rnd(-4,5),q=rnd(-4,5);if(p===0)p=3;if(q===0)q=2;
      let n=rnd(-5,5);if(n===0)n=2;return{kind,p,q,lead:rnd(1,2),m:rnd(1,5),n};},
    build(p){
      const kind=p.kind||'a+b 구하기';
      /* ── 곱셈 전개형 : (x+m)(x−m)=x²+a 처럼 왼쪽을 펼쳐서 짝을 맞추는 유형 (2022-1회 2번) ── */
      if(kind==='곱셈 전개형 (합·차 공식)'){
        const m=p.m||1,a=-m*m,ch=numChoices(a);
        const q=`등식 ${tex(`(x+${nf(m)})(x-${nf(m)})=x^2+a`)}가 ${tex('x')}에 대한 항등식일 때, 상수 ${tex('a')}의 값은?`;
        const sol=[`합·차 공식 ${tex('(x+m)(x-m)=x^2-m^2')}을 씁니다.`,
          `${tex(`(x+${nf(m)})(x-${nf(m)})=x^2-${nf(m*m)}`)}`,
          `${tex('x^2+a')}와 짝을 맞추면 ${tex('a='+nf(a))}`];
        return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(a)};
      }
      if(kind==='곱셈 전개형 (두 일차식)'){
        const m=p.m||1,n=p.n||2,A=m+n,B=m*n,ans=A+B,ch=numChoices(ans);
        const q=`등식 ${tex(`(x${tail(m)})(x${tail(n)})=x^2+ax+b`)}가 ${tex('x')}에 대한 항등식일 때, 두 상수 ${tex('a')}, ${tex('b')}에 대하여 ${tex('a+b')}의 값은?`;
        const sol=[`왼쪽을 펼칩니다 : ${tex(`(x${tail(m)})(x${tail(n)})=x^2+(${nf(m)}${term(n,'',false)})x+(${par(m)}\\times${par(n)})`)}`,
          `정리하면 ${tex(`x^2${term(A,'x',false)}${term(B,'',false)}`)} → ${tex('a='+nf(A))}, ${tex('b='+nf(B))}`,
          `따라서 ${tex(`a+b=${par(A)}+${par(B)}=${nf(ans)}`)}`];
        return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
      }
      /* ── 기본형 : 양변 계수 비교 ── */
      const L=poly([[p.lead,'x^2'],[p.p,'x']])+'+a',R=poly([[p.lead,'x^2']])+'+bx'+term(p.q,'',false);
      const a=p.q,b=p.p;
      const ask=kind==='a만 구하기'?'a':kind==='b만 구하기'?'b':'a+b';
      const ans=ask==='a'?a:ask==='b'?b:a+b,ch=numChoices(ans);
      const q=ask==='a+b'
        ?`등식 ${tex(L+'='+R)}이 ${tex('x')}에 대한 항등식일 때, 두 상수 ${tex('a')}, ${tex('b')}에 대하여 ${tex('a+b')}의 값은?`
        :`등식 ${tex(L+'='+R)}이 ${tex('x')}에 대한 항등식일 때, 상수 ${tex(ask)}의 값은?`;
      const sol=[`${tex('x')} 자리 짝 맞추기 : 왼쪽은 ${tex(nf(b))}, 오른쪽은 ${tex('b')} → ${tex('b='+nf(b))}`,
        `맨 뒤 숫자 짝 맞추기 : 왼쪽은 ${tex('a')}, 오른쪽은 ${tex(nf(a))} → ${tex('a='+nf(a))}`,
        ask==='a+b'?`따라서 ${tex(`a+b=${par(a)}+${par(b)}=${nf(ans)}`)}`:`묻는 것은 ${tex(ask)} 하나이므로 ${tex(ask+'='+nf(ans))}`];
      return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  },
  { id:'u3', tag:'3번', area:'A', title:'나머지정리 · 조립제법', src:'2023~2026 매회 3번',
    fields:[{k:'kind',label:'문제 종류',sel:['나머지 R (조립제법 표)','몫 구하기 (조립제법 표)','나머지정리 (대입)','나누어떨어지는 조건']},
      {k:'k',label:'나누는 수 k (x−k)',min:-3,max:3},{k:'b',label:'x² 계수',min:-5,max:5},{k:'c',label:'x 계수',min:-6,max:6},{k:'d',label:'상수항',min:-6,max:6}],
    def:{kind:'나머지 R (조립제법 표)',k:1,b:2,c:4,d:-1},
    rand(){return{kind:pick(['나머지 R (조립제법 표)','나머지 R (조립제법 표)','몫 구하기 (조립제법 표)','나머지정리 (대입)','나누어떨어지는 조건']),
      k:pick([-2,-1,1,2,3]),b:rnd(-3,4),c:rnd(-4,5),d:rnd(-5,5)};},
    build(p){
      if(p.k===0)return{err:'나누는 수 k는 0이 아니어야 합니다.'};
      const kind=p.kind||'나머지 R (조립제법 표)';
      const q2=p.b+p.k,q3=p.c+p.k*q2,R=p.d+p.k*q3;const products=[p.k,p.k*q2,p.k*q3];
      const P=poly([[1,'x^3'],[p.b,'x^2'],[p.c,'x'],[p.d,'']]);const div=p.k>=0?`x-${nf(p.k)}`:`x+${nf(-p.k)}`;
      const quot=poly([[1,'x^2'],[q2,'x'],[q3,'']]);
      const table=fig(synthSVG(nf(p.k),[1,p.b,p.c,p.d].map(nf),products.map(nf),[1,q2,q3,R].map(nf),true));
      const steps=[`내려쓰기 : 첫 칸 1을 그대로 내려씁니다.`,
        `곱하고 더하기 : ${tex(`${par(p.k)}\\times 1=${nf(products[0])}`)}, ${tex(`${par(p.b)}+${par(products[0])}=${nf(q2)}`)}`,
        `다시 : ${tex(`${par(p.k)}\\times ${par(q2)}=${nf(products[1])}`)}, ${tex(`${par(p.c)}+${par(products[1])}=${nf(q3)}`)}`,
        `마지막 : ${tex(`${par(p.k)}\\times ${par(q3)}=${nf(products[2])}`)}, ${tex(`${par(p.d)}+${par(products[2])}=${nf(R)}`)}`];

      /* ── 몫 구하기 (2022-1회 3번) : 맨 아랫줄에서 나머지를 뺀 앞쪽이 몫 ── */
      if(kind==='몫 구하기 (조립제법 표)'){
        const wrongs=[poly([[1,'x^2'],[q2,'x'],[R,'']]),poly([[1,'x^2'],[q3,'x'],[q2,'']]),
          poly([[2,'x'],[q2,'']]),poly([[1,'x^2'],[q2+1,'x'],[q3,'']]),poly([[1,'x'],[q2,'']])];
        const ch=pickChoices(quot,wrongs,i=>poly([[1,'x^2'],[q2+i,'x'],[q3-i,'']]));
        return{q:`다음은 조립제법을 이용하여 다항식 ${tex(P)}을 일차식 ${tex(div)}로 나누어 몫과 나머지를 구하는 과정이다. 이때, 몫은?`,
          figure:table,choices:ch.list,ans:ch.ans,layout:'two',
          sol:[...steps,`맨 아랫줄은 ${tex(`1,\\ ${nf(q2)},\\ ${nf(q3)},\\ ${nf(R)}`)} 입니다.`,
            `<b>마지막 칸은 나머지</b>이고, 그 앞의 수들이 <b>몫의 계수</b>입니다 → ${tex(`1,\\ ${nf(q2)},\\ ${nf(q3)}`)}`,
            `삼차식을 일차식으로 나누었으므로 몫은 이차식 : ${tex(quot)}`],
          answerTex:quot};
      }
      /* ── 나머지정리 (표 없이 대입) ── */
      if(kind==='나머지정리 (대입)'){
        const ch=numChoices(R);
        return{q:`다항식 ${tex(P)}을 일차식 ${tex(div)}로 나누었을 때, 나머지는?`,
          choices:ch.list,ans:ch.ans,answerTex:nf(R),
          sol:[`나머지정리 : ${tex(`P(x)`)}를 ${tex(div)}로 나눈 나머지는 ${tex(`P(${nf(p.k)})`)} 입니다.`,
            `${tex(`P(${nf(p.k)})=${par(p.k)}^3${term(p.b,'',false)}\\times${par(p.k)}^2${term(p.c,'',false)}\\times${par(p.k)}${term(p.d,'',false)}`)}`,
            `계산하면 ${tex('='+nf(R))}`,
            `조립제법으로 확인해도 맨 아래 마지막 칸이 ${tex(nf(R))} 입니다.`]};
      }
      /* ── 나누어떨어지는 조건 (2021-2회 3번) : 나머지 = 0 이 되도록 상수항을 되찾는다 ── */
      if(kind==='나누어떨어지는 조건'){
        const aVal=-(p.k*q3);                                  // d 자리에 들어갈 값
        const Pa=poly([[1,'x^3'],[p.b,'x^2'],[p.c,'x']])+'+a';
        const ch=numChoices(aVal);
        return{q:`다항식 ${tex(Pa)}가 ${tex(div)}로 나누어떨어질 때, 상수 ${tex('a')}의 값은?`,
          choices:ch.list,ans:ch.ans,answerTex:nf(aVal),
          sol:[`나누어떨어진다 = <b>나머지가 0</b> 이라는 뜻입니다.`,
            `나머지정리에 의해 ${tex(`P(${nf(p.k)})=0`)} 이어야 합니다.`,
            `${tex(`${par(p.k)}^3${term(p.b,'',false)}\\times${par(p.k)}^2${term(p.c,'',false)}\\times${par(p.k)}+a=0`)}`,
            `${tex(`${nf(p.k*q3)}+a=0`)} → ${tex('a='+nf(aVal))}`]};
      }
      /* ── 기본형 : 나머지 R ── */
      const ch=numChoices(R);
      return{q:`다음은 조립제법을 이용하여 다항식 ${tex(P)}을 일차식 ${tex(div)}로 나누었을 때의 몫과 나머지를 구하는 과정이다. 이때, 나머지 ${tex('R')}의 값은?`,
        figure:table,choices:ch.list,ans:ch.ans,answerTex:nf(R),
        sol:[...steps,`맨 아래 마지막 칸이 나머지이므로 ${tex('R='+nf(R))} (몫은 ${tex(quot)})`,
          `확인 : ${tex('x='+nf(p.k))}을 대입해도 나머지가 나옵니다(나머지정리).`]};
    }
  },
  { id:'u4', tag:'4번', area:'A', title:'다항식의 인수분해', src:'2023~2026 매회 4번',
    fields:[{k:'kind',label:'문제 종류',sel:['세제곱의 합 (앞 괄호 a)','세제곱의 차 (앞 괄호 a)','세제곱 공식 (뒤 괄호 a)','완전세제곱 (x−a)³','완전세제곱 (x+a)³']},
      {k:'a',label:'a 값',min:2,max:5}],
    def:{kind:'세제곱의 합 (앞 괄호 a)',a:2},
    rand(){return{kind:pick(['세제곱의 합 (앞 괄호 a)','세제곱의 차 (앞 괄호 a)','세제곱 공식 (뒤 괄호 a)','완전세제곱 (x−a)³','완전세제곱 (x+a)³']),a:rnd(2,5)};},
    build(p){
      const kind=p.kind||(p.sg==='−'?'세제곱의 차 (앞 괄호 a)':'세제곱의 합 (앞 괄호 a)');
      const a=p.a,cube=a*a*a,sq=a*a,ch=numChoices(a);

      /* ── 완전세제곱 (2022-1회 4번) : x³−3ax²+3a²x−a³=(x−a)³ ── */
      if(kind.indexOf('완전세제곱')===0){
        const minus=kind.indexOf('−')>=0;
        const s=minus?-1:1;                                    // (x+sa)³
        const left=poly([[1,'x^3'],[3*s*a,'x^2'],[3*sq,'x'],[s*cube,'']]);
        const right=minus?'(x-a)^3':'(x+a)^3';
        return{q:`다항식 ${tex(left)}을 인수분해한 식이 ${tex(right)}일 때, 상수 ${tex('a')}의 값은?`,
          choices:ch.list,ans:ch.ans,answerTex:nf(a),
          sol:[`공식 ${tex(minus?'(x-a)^3=x^3-3ax^2+3a^2x-a^3':'(x+a)^3=x^3+3ax^2+3a^2x+a^3')}`,
            `맨 뒤 숫자를 봅니다 : ${tex(nf(s*cube))}${minus?`는 ${tex(`-${nf(a)}^3`)}`:`은 ${tex(`${nf(a)}^3`)}`} → ${tex('a='+nf(a))}`,
            `${tex('x^2')} 자리로 확인 : ${tex(`3a=${nf(3*a)}`)} 이므로 ${tex('a='+nf(a))} 가 맞습니다.`]};
      }

      /* ── 세제곱의 합·차 ── */
      const plus=kind.indexOf('합')>=0||kind==='세제곱 공식 (뒤 괄호 a)';
      const left=`x^3${plus?'+':'-'}${nf(cube)}`;

      // 뒤 괄호의 상수를 묻는 형태 (2021-2회 4번) : a = (밑)²
      if(kind==='세제곱 공식 (뒤 괄호 a)'){
        const right=`(x+${nf(a)})(x^2-${nf(a)}x+a)`;
        const ch2=numChoices(sq);
        return{q:`다항식 ${tex(left)}을 인수분해한 식이 ${tex(right)}일 때, 상수 ${tex('a')}의 값은?`,
          choices:ch2.list,ans:ch2.ans,answerTex:nf(sq),
          sol:[`${tex(nf(cube))}은 ${tex(`${nf(a)}^3`)}이므로 세제곱의 합 공식을 씁니다.`,
            `${tex(`x^3+${nf(a)}^3=(x+${nf(a)})(x^2-${nf(a)}x+${nf(a)}^2)`)}`,
            `뒤 괄호의 맨 뒤는 ${tex(`${nf(a)}^2=${nf(sq)}`)} → ${tex('a='+nf(sq))}`]};
      }
      const right=plus?`(x+a)(x^2-${nf(a)}x+${nf(sq)})`:`(x-a)(x^2+${nf(a)}x+${nf(sq)})`;
      return{q:`다항식 ${tex(left)}을 인수분해한 식이 ${tex(right)}일 때, 상수 ${tex('a')}의 값은?`,
        choices:ch.list,ans:ch.ans,answerTex:nf(a),
        sol:[`${tex(nf(cube))}은 ${tex(`${nf(a)}^3`)}이므로 ${tex(`${left}=x^3${plus?'+':'-'}${nf(a)}^3`)}`,
          `공식 ${tex(plus?'x^3+a^3=(x+a)(x^2-ax+a^2)':'x^3-a^3=(x-a)(x^2+ax+a^2)')}에 ${tex('a='+nf(a))}을 넣으면 ${tex(plus?`(x+${nf(a)})(x^2-${nf(a)}x+${nf(sq)})`:`(x-${nf(a)})(x^2+${nf(a)}x+${nf(sq)})`)}`,
          `문제의 식과 나란히 비교하면 ${tex('a='+nf(a))}`]};
    }
  },
  { id:'u5', tag:'5번', area:'A', title:'허수와 켤레복소수', src:'2023~2026 매회 5번',
    fields:[{k:'kind',label:'문제 종류',sel:['켤레복소수 a+b','켤레복소수 a만','i 곱셈 후 실수부','i² 포함 계산','복소수 상등']},
      {k:'p',label:'실수 부분',min:-5,max:5},{k:'q',label:'허수 부분 (i의 계수)',min:-5,max:5}],
    def:{kind:'켤레복소수 a+b',p:2,q:-1},
    rand(){return{kind:pick(['켤레복소수 a+b','켤레복소수 a+b','켤레복소수 a만','i 곱셈 후 실수부','i² 포함 계산','복소수 상등']),
      p:rnd(1,5),q:pick([-3,-2,-1,1,2,3])};},
    build(p){
      if(p.q===0)return{err:'허수 부분이 0이면 켤레복소수 문제가 되지 않습니다.'};
      const kind=p.kind||'켤레복소수 a+b';
      const z=poly([[p.p,''],[p.q,'i']]),conj=poly([[p.p,''],[-p.q,'i']]);

      /* ── i를 곱해서 펼치는 유형 (2021-2회 5번) : i(1+ki)=a+i ── */
      if(kind==='i 곱셈 후 실수부'){
        const k=Math.abs(p.q)||2,ans=-k,ch=numChoices(ans);
        return{q:`${tex(`i(1+${nf(k)}i)=a+i`)}일 때, 실수 ${tex('a')}의 값은? (단, ${tex('i=\\sqrt{-1}')})`,
          choices:ch.list,ans:ch.ans,answerTex:nf(ans),
          sol:[`괄호를 펼칩니다 : ${tex(`i(1+${nf(k)}i)=i+${nf(k)}i^2`)}`,
            `${tex('i^2=-1')} 이므로 ${tex(`${nf(k)}i^2=${nf(-k)}`)}`,
            `정리하면 ${tex(`${nf(-k)}+i`)} → ${tex('a+i')}와 짝을 맞추면 ${tex('a='+nf(ans))}`]};
      }
      /* ── i²을 정리하는 유형 (2022-1회 5번) : p−i+i²=a−i ── */
      if(kind==='i² 포함 계산'){
        const ans=p.p-1,ch=numChoices(ans);
        return{q:`${tex(`${nf(p.p)}-i+i^2=a-i`)}일 때, 실수 ${tex('a')}의 값은? (단, ${tex('i=\\sqrt{-1}')})`,
          choices:ch.list,ans:ch.ans,answerTex:nf(ans),
          sol:[`${tex('i^2=-1')} 을 먼저 바꿔 넣습니다.`,
            `${tex(`${nf(p.p)}-i+i^2=${nf(p.p)}-i-1`)}`,
            `실수끼리 정리하면 ${tex(`${nf(ans)}-i`)} → ${tex('a-i')}와 짝을 맞추면 ${tex('a='+nf(ans))}`]};
      }
      /* ── 복소수 상등 ── */
      if(kind==='복소수 상등'){
        const ans=p.p+p.q,ch=numChoices(ans);
        return{q:`${tex(`a+bi=${z}`)}일 때, 두 실수 ${tex('a')}, ${tex('b')}에 대하여 ${tex('a+b')}의 값은? (단, ${tex('i=\\sqrt{-1}')})`,
          choices:ch.list,ans:ch.ans,answerTex:nf(ans),
          sol:[`복소수가 같으려면 <b>실수 부분끼리, 허수 부분끼리</b> 같아야 합니다.`,
            `실수 부분 : ${tex('a='+nf(p.p))} / 허수 부분 : ${tex('b='+nf(p.q))}`,
            `따라서 ${tex(`a+b=${par(p.p)}+${par(p.q)}=${nf(ans)}`)}`]};
      }
      /* ── 켤레복소수 ── */
      const a=p.p,b=-p.q,onlyA=kind==='켤레복소수 a만';
      const ans=onlyA?a:a+b,ch=numChoices(ans);
      const q=onlyA
        ?`복소수 ${tex(z)}의 켤레복소수가 ${tex('a'+(b>=0?'+':'-')+nf(Math.abs(b))+'i')}일 때, 실수 ${tex('a')}의 값은? (단, ${tex('i=\\sqrt{-1}')})`
        :`복소수 ${tex(z)}의 켤레복소수가 ${tex('a+bi')}일 때, 두 실수 ${tex('a')}, ${tex('b')}에 대하여 ${tex('a+b')}의 값은? (단, ${tex('i=\\sqrt{-1}')})`;
      const sol=[`${tex('i')} 앞의 부호만 뒤집습니다 : ${tex(z)}의 켤레복소수는 ${tex(conj)}`,
        onlyA?`${tex('a')} 자리는 실수 부분이므로 ${tex('a='+nf(a))}`:`${tex('a+bi')}와 나란히 놓으면 ${tex('a='+nf(a))}, ${tex('b='+nf(b))}`,
        onlyA?`따라서 ${tex('a='+nf(ans))}`:`따라서 ${tex(`a+b=${par(a)}+${par(b)}=${nf(ans)}`)}`];
      return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  },

  /* ================================================================
     영역 B. 방정식과 부등식
     ================================================================ */
  { id:'u6', tag:'6번', area:'B', title:'이차방정식의 해 (중근 · 한 근 대입)', src:'2023~2026 매회 6번',
    fields:[{k:'kind',label:'문제 종류',sel:['중근','한 근 대입','두 근의 합 α+β','두 근의 곱 αβ','두 근으로 방정식 세우기']},
      {k:'k',label:'중근용 k (c=k²)',min:1,max:5},{k:'sg',label:'x항 부호',sel:['+','−']},{k:'r',label:'대입용 근 r',min:1,max:3},{k:'a',label:'대입용 a',min:-4,max:4},
      {k:'r1',label:'[근과 계수] 근 1',min:-5,max:5},{k:'r2',label:'[근과 계수] 근 2',min:-5,max:5}],
    def:{kind:'중근',k:2,sg:'+',r:1,a:3,r1:-1,r2:5},
    /* '한 근 대입'은 이차방정식 기출로 확인되지 않아 랜덤에서는 내지 않는다 (직접 고르면 가능) */
    rand(){let a=rnd(-3,4);if(a===0)a=2;let r1=nz(-5,4),r2=nz(-4,5);if(r1===r2)r2=r1+1;
      return{kind:pick(['중근','중근','두 근의 합 α+β','두 근의 곱 αβ','두 근으로 방정식 세우기']),
        k:rnd(1,4),sg:pick(['+','−']),r:rnd(1,3),a,r1,r2};},
    build(p){
      const kind=p.kind||'중근';
      /* ── 근과 계수의 관계 (2021-2회 6번, 2022-1회 6번) ── */
      if(kind==='두 근의 합 α+β'||kind==='두 근의 곱 αβ'||kind==='두 근으로 방정식 세우기'){
        const r1=p.r1,r2=p.r2;
        if(r1===r2)return{err:'두 근이 서로 달라야 합니다.'};
        const B=-(r1+r2),C=r1*r2;                    // x²+Bx+C=0
        const eq=`x^2${term(B,'x',false)}${term(C,'',false)}=0`;
        if(kind==='두 근으로 방정식 세우기'){
          const ans=r1+r2,ch=numChoices(ans);
          return{q:`두 수 ${tex(nf(r1))}, ${tex(nf(r2))}를 근으로 하고 ${tex('x^2')}의 계수가 1인 이차방정식이 ${tex(`x^2-ax${term(C,'',false)}=0`)}일 때, 상수 ${tex('a')}의 값은?`,
            choices:ch.list,ans:ch.ans,answerTex:nf(ans),
            sol:[`두 근이 ${tex(nf(r1))}, ${tex(nf(r2))}이면 ${tex(`(x${tail(-r1)})(x${tail(-r2)})=0`)}`,
              `펼치면 ${tex(eq)}`,
              `${tex(`x^2-ax${term(C,'',false)}=0`)}과 짝을 맞추면 ${tex(`-a=${nf(B)}`)} → ${tex('a='+nf(ans))}`,
              `빠른 길 : ${tex('a')}는 <b>두 근의 합</b>입니다 → ${tex(`${par(r1)}+${par(r2)}=${nf(ans)}`)}`]};
        }
        const sum=kind==='두 근의 합 α+β';
        const ans=sum?r1+r2:C,ch=numChoices(ans);
        return{q:`이차방정식 ${tex(eq)}의 두 근을 ${tex('\\alpha')}, ${tex('\\beta')}라고 할 때, ${tex(sum?'\\alpha+\\beta':'\\alpha\\beta')}의 값은?`,
          choices:ch.list,ans:ch.ans,answerTex:nf(ans),
          sol:[`이차방정식 ${tex('x^2+bx+c=0')}에서 <b>두 근의 합은 ${tex('-b')}</b>, <b>두 근의 곱은 ${tex('c')}</b> 입니다.`,
            sum?`${tex('x')}의 계수가 ${tex(nf(B))}이므로 ${tex(`\\alpha+\\beta=-${par(B)}=${nf(ans)}`)}`
               :`상수항이 ${tex(nf(C))}이므로 ${tex(`\\alpha\\beta=${nf(ans)}`)}`,
            `직접 풀어 확인 : 두 근은 ${tex(nf(r1))}, ${tex(nf(r2))} → ${tex(sum?`${par(r1)}+${par(r2)}=${nf(ans)}`:`${par(r1)}\\times${par(r2)}=${nf(ans)}`)}`]};
      }
      if(kind==='중근'){
        const k=p.k,c=k*k,a=2*k,plus=p.sg==='+';
        const eq=`x^2${plus?'+':'-'}ax+${nf(c)}=0`;const ch=numChoices(a);
        const q=`이차방정식 ${tex(eq)}이 중근을 가질 때, 양수 ${tex('a')}의 값은?`;
        const sol=[`${tex(nf(c))}은 ${tex(`${nf(k)}^2`)}이므로 접힌 모양은 ${tex(`(x${plus?'+':'-'}${nf(k)})^2`)}이어야 합니다.`,
          `${tex(`(x${plus?'+':'-'}${nf(k)})^2=x^2${plus?'+':'-'}${nf(a)}x+${nf(c)}`)} → ${tex('a='+nf(a))}`,
          `판별식으로 확인 : ${tex(`a^2-4\\times ${nf(c)}=0`)} → ${tex(`a^2=${nf(4*c)}`)} → 양수 ${tex('a='+nf(a))}`];
        return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(a)};
      }
      const r=p.r,a=p.a,c=-(r*r+a*r);const eqTex=`x^2+ax${tail(c)}=0`;const ch=numChoices(a);
      const q=`이차방정식 ${tex(eqTex)}의 한 근이 ${tex(nf(r))}일 때, 상수 ${tex('a')}의 값은?`;
      const sol=[`${tex('x')} 자리에 ${tex(nf(r))}을 넣습니다 : ${tex(`${nf(r)}^2+a\\times ${nf(r)}${tail(c)}=0`)}`,
        `${tex(`${nf(r*r)}+${nf(r)}a${tail(c)}=0`)} → ${tex(`${nf(r)}a=${nf(-(r*r+c))}`)} → ${tex('a='+nf(a))}`];
      return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(a)};
    }
  },
  { id:'u7', tag:'7번', area:'B', title:'이차함수의 최댓값 · 최솟값', src:'2023~2026 매회 7번', coord:true,
    fields:[{k:'a',label:'볼록 방향',sel:['아래로 볼록 (a=1)','위로 볼록 (a=-1)']},{k:'p',label:'꼭짓점 x (p)',min:-3,max:4},{k:'q',label:'꼭짓점 y (q)',min:-4,max:4},{k:'lo',label:'범위 시작',min:-4,max:4},{k:'hi',label:'범위 끝',min:-3,max:6},{k:'ask',label:'문제 종류',sel:['최솟값','최댓값']}],
    def:{a:'아래로 볼록 (a=1)',p:1,q:-2,lo:0,hi:3,ask:'최솟값'},
    rand(){const a=pick(['아래로 볼록 (a=1)','아래로 볼록 (a=1)','위로 볼록 (a=-1)']);const p=rnd(-1,3),q=rnd(-3,3);const lo=p-rnd(0,2),hi=p+rnd(1,3);
      const ask=a.includes('-1')?pick(['최댓값','최댓값','최솟값']):pick(['최솟값','최솟값','최댓값']);return{a,p,q,lo,hi:hi===lo?hi+1:hi,ask};},
    build(p){
      if(p.lo>=p.hi)return{err:'범위 시작이 끝보다 작아야 합니다.'};
      const a=String(p.a).includes('-1')?-1:1;const f=x=>a*(x-p.p)**2+p.q;
      const inside=p.p>=p.lo&&p.p<=p.hi;
      const cand=[[p.lo,f(p.lo)],[p.hi,f(p.hi)]];if(inside)cand.push([p.p,p.q]);
      const isMin=p.ask==='최솟값';let best=cand[0];for(const c of cand)if(isMin?c[1]<best[1]:c[1]>best[1])best=c;
      const ans=best[1],ch=numChoices(ans);
      const expr=`y=${a===-1?'-':''}${p.p===0?'x^2':`(${xm(p.p)})^2`}${tail(p.q)}`;
      const q=`${tex(`${nf(p.lo)} \\le x \\le ${nf(p.hi)}`)}일 때, 이차함수 ${tex(expr)}의 <b>${p.ask}</b>은?`;
      const ys=cand.map(c=>c[1]).concat([p.q]);
      const ymax=Math.max(...ys,1)+1,ymin=Math.min(...ys,-1)-1,xmin=Math.min(p.lo,-1)-1,xmax=Math.max(p.hi,1)+1;
      const items=[{t:'fn',f,color:GREY,dash:true,width:2.8},{t:'fn',f,from:p.lo,to:p.hi,width:5},
        {t:'pt',x:p.lo,y:f(p.lo),guide:true,color:NAVY,r:7},{t:'pt',x:p.hi,y:f(p.hi),guide:true,color:NAVY,r:7}];
      /* 기출 그림에는 '꼭짓점' 같은 글자 없이 점과 안내 점선만 그려진다 */
      if(inside)items.push({t:'pt',x:p.p,y:p.q,guide:true,r:8});
      const figure=fig(planeSVG({xmin,xmax,ymin,ymax,s:34,maxW:420},items));
      const sol=[
        `꼭짓점은 ${tex(pr(p.p,p.q))}이고, ${a>0?'a가 양수라 아래로 볼록한 U 모양':'a가 음수라 위로 볼록한 ∩ 모양'}입니다.`,
        inside?`범위 ${tex(`${nf(p.lo)} \\le x \\le ${nf(p.hi)}`)} 안에 꼭짓점 ${tex('x='+nf(p.p))}가 <b>들어 있습니다.</b> 후보는 양 끝점과 꼭짓점입니다.`
              :`범위 안에 꼭짓점이 <b>없습니다.</b> 이럴 때는 굵은 점으로 표시된 시작점과 끝점만 비교하면 됩니다.`,
        ...cand.map(([x,y])=>`${tex('x='+nf(x))} → ${tex(`y=${a===-1?'-':''}(${par(x)}${p.p>0?'-'+nf(p.p):(p.p<0?'+'+nf(-p.p):'')})^2${tail(p.q)}=${nf(y)}`)}`),
        `가장 ${isMin?'작은':'큰'} 값은 ${tex('x='+nf(best[0]))}일 때 ${tex(nf(ans))}이므로 ${p.ask}은 ${tex(nf(ans))}`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  },
  { id:'u8a', tag:'8번', area:'B', title:'삼차방정식의 한 근', src:'2026-1회 9번 · 2025-2회 8번 계열',
    fields:[{k:'form',label:'문제 종류',sel:['x³+ax+c 꼴','x³+x²+ax+c 꼴 (기출형)']},
      {k:'r',label:'주어진 근 r',min:1,max:3},{k:'a',label:'정답 a',min:-6,max:9}],
    def:{form:'x³+ax+c 꼴',r:1,a:4},
    rand(){let a=rnd(-4,8);if(a===0)a=1;return{form:pick(['x³+ax+c 꼴','x³+x²+ax+c 꼴 (기출형)']),r:rnd(1,2),a};},
    build(p){return buildRootDeg(p,'삼차');}
  },
  { id:'u8b', tag:'8번', area:'B', title:'사차방정식의 한 근', src:'2026-2회 8번 · 2024-1회 8번 계열',
    fields:[{k:'r',label:'주어진 근 r',min:1,max:2},{k:'a',label:'정답 a',min:-4,max:9}],
    def:{r:1,a:4},
    rand(){let a=rnd(-3,8);if(a===0)a=1;return{r:pick([1,1,1,2]),a};},
    build(p){return buildRootDeg(p,'사차');}
  },
  { id:'u9', tag:'9번', area:'B', title:'이차부등식의 해', src:'2023~2026 매회 9·10번',
    fields:[{k:'kind',label:'문제 종류',sel:['수직선 그림 고르기','해 고르기 (식으로)','절댓값 부등식 (수직선)','연립부등식 (해의 끝 a)']},
      {k:'r1',label:'작은 근',min:-5,max:4},{k:'r2',label:'큰 근',min:-4,max:5},{k:'sign',label:'부등호',sel:['≤','≥','<','>']}],
    def:{kind:'수직선 그림 고르기',r1:-1,r2:2,sign:'≤'},
    rand(){const r1=rnd(-4,2);return{kind:pick(['수직선 그림 고르기','수직선 그림 고르기','해 고르기 (식으로)','해 고르기 (식으로)','절댓값 부등식 (수직선)','연립부등식 (해의 끝 a)']),
      r1,r2:r1+rnd(1,4),sign:pick(['≤','≥','<','>'])};},
    build(p){
      if(p.r1>=p.r2)return{err:'작은 근이 큰 근보다 작아야 합니다.'};
      const kind=p.kind||'수직선 그림 고르기';

      /* ── 연립부등식 (2021-2회 9번) : 두 일차부등식을 각각 풀어 겹치는 구간 ── */
      if(kind==='연립부등식 (해의 끝 a)'){
        const B=p.r1,A=p.r2,k=rnd(2,4);                       // (k+1)x<kx+A , (k+1)x>kx+B
        const ch=numChoices(A);
        const sys=`\\begin{cases}${nf(k+1)}x<${nf(k)}x${tail(A)}\\\\ ${nf(k+1)}x>${nf(k)}x${tail(B)}\\end{cases}`;
        return{q:`연립부등식 ${tex(sys)}의 해가 ${tex(`${nf(B)}<x<a`)}일 때, 상수 ${tex('a')}의 값은?`,
          choices:ch.list,ans:ch.ans,answerTex:nf(A),
          sol:[`위 식 : ${tex(`${nf(k+1)}x-${nf(k)}x${tail(A)}>0`)} 꼴로 옮기면 ${tex('x<'+nf(A))}`,
            `아래 식 : 같은 방법으로 옮기면 ${tex('x>'+nf(B))}`,
            `두 해가 겹치는 구간은 ${tex(`${nf(B)}<x<${nf(A)}`)}`,
            `${tex(`${nf(B)}<x<a`)}와 짝을 맞추면 ${tex('a='+nf(A))}`]};
      }
      /* ── 절댓값 부등식 (2021-2회 10번) : |x−c| ≤ d → c−d ≤ x ≤ c+d ── */
      if(kind==='절댓값 부등식 (수직선)'){
        const c=Math.round((p.r1+p.r2)/2),d=Math.max(1,Math.round((p.r2-p.r1)/2));
        const lo=c-d,hi=c+d,closed2=p.sign==='≤'||p.sign==='≥',ge=p.sign==='≥'||p.sign==='>';
        const sgTex2=ge?(closed2?'\\ge':'>'):(closed2?'\\le':'<');
        const opts2=[{h:numlineSVG(lo,hi,'in',closed2),ok:!ge},{h:numlineSVG(lo,hi,'out',closed2),ok:ge},
          {h:numlineSVG(lo-1,hi+1,'in',closed2),ok:false},{h:numlineSVG(lo-1,hi+1,'out',closed2),ok:false}];
        const sh2=shuffle(opts2),ans2=sh2.findIndex(o=>o.ok);
        const lt2=closed2?'\\le':'<',gt2=closed2?'\\ge':'>';
        const at=ge?`x ${lt2} ${nf(lo)}\\ \\text{또는}\\ x ${gt2} ${nf(hi)}`:`${nf(lo)} ${lt2} x ${lt2} ${nf(hi)}`;
        return{q:`부등식 ${tex(`|${xm(c)}| ${sgTex2} ${nf(d)}`)}의 해를 수직선 위에 나타낸 것은?`,
          choices:sh2.map(o=>`<span class="cs">${o.h}</span>`),raw:true,layout:'two',ans:ans2,answerTex:at,
          sol:[`절댓값은 <b>${tex(nf(c))}에서 얼마나 떨어져 있는가</b>를 뜻합니다.`,
            ge?`${tex(nf(d))}보다 <b>멀리</b> 있는 곳이므로 바깥쪽 두 갈래입니다.`
               :`${tex(nf(d))}보다 <b>가까운</b> 곳이므로 ${tex(nf(c))}를 가운데 두고 양옆으로 ${tex(nf(d))}칸입니다.`,
            `${tex(`${nf(c)}-${nf(d)}=${nf(lo)}`)}, ${tex(`${nf(c)}+${nf(d)}=${nf(hi)}`)} → ${tex(at)}`,
            closed2?'등호가 있으므로 끝점은 까만 점입니다.':'등호가 없으므로 끝점은 빈 점입니다.']};
      }

      const{r1,r2}=p,closed=p.sign==='≤'||p.sign==='≥',inside=p.sign==='≤'||p.sign==='<';

      /* ── 해를 식으로 고르는 형태 (2022-1회 10번) ── */
      if(kind==='해 고르기 (식으로)'){
        const lt=closed?'\\le':'<',gt=closed?'\\ge':'>';
        const fac0=`(${xm(r1)})(${xm(r2)})`,sg0={'≤':'\\le','≥':'\\ge','<':'<','>':'>'}[p.sign];
        const correct=inside?`${nf(r1)} ${lt} x ${lt} ${nf(r2)}`:`x ${lt} ${nf(r1)}\\ \\text{또는}\\ x ${gt} ${nf(r2)}`;
        const wrongs=[inside?`x ${lt} ${nf(r1)}\\ \\text{또는}\\ x ${gt} ${nf(r2)}`:`${nf(r1)} ${lt} x ${lt} ${nf(r2)}`,
          `x ${lt} ${nf(r1)}`,`x ${gt} ${nf(r2)}`,`${nf(-r2)} ${lt} x ${lt} ${nf(-r1)}`];
        const ch0=pickChoices(correct,wrongs,i=>`x ${gt} ${nf(r1+i)}`);
        return{q:`이차부등식 ${tex(fac0+' '+sg0+' 0')}의 해는?`,
          choices:ch0.list,ans:ch0.ans,layout:'two',answerTex:correct,
          sol:[`괄호를 0으로 만드는 수 : ${tex('x='+nf(r1))}, ${tex('x='+nf(r2))}`,
            `부등호가 ${tex(sg0+' 0')}이므로 ${inside?'두 수 <b>사이</b>':'두 수의 <b>바깥쪽</b>'}가 답입니다.`,
            `따라서 ${tex(correct)}`]};
      }
      const fac=`(${xm(r1)})(${xm(r2)})`,sgTex={'≤':'\\le','≥':'\\ge','<':'<','>':'>'}[p.sign];
      let alt=[-r2,-r1];if(alt[0]===r1&&alt[1]===r2)alt=[r1-1,r2-1];
      const opts=[{h:numlineSVG(r1,r2,'in',closed),ok:inside},{h:numlineSVG(r1,r2,'out',closed),ok:!inside},{h:numlineSVG(alt[0],alt[1],'in',closed),ok:false},{h:numlineSVG(alt[0],alt[1],'out',closed),ok:false}];
      const sh=shuffle(opts);const ans=sh.findIndex(o=>o.ok);
      const q=`이차부등식 ${tex(fac+' '+sgTex+' 0')}의 해를 수직선 위에 나타낸 것은?`;
      const lt=closed?'\\le':'<',gt=closed?'\\ge':'>';
      const answerTex=inside?`${nf(r1)} ${lt} x ${lt} ${nf(r2)}`:`x ${lt} ${nf(r1)}\\ \\text{또는}\\ x ${gt} ${nf(r2)}`;
      const sol=[`괄호를 0으로 만드는 수 : ${tex(xm(r1)+'=0')} → ${tex('x='+nf(r1))}, ${tex(xm(r2)+'=0')} → ${tex('x='+nf(r2))}`,
        `부등호가 ${tex(sgTex+' 0')}이므로 ${inside?'두 수 사이':'두 수의 바깥쪽'}이 답입니다. ${closed?'등호가 있어 끝점을 까만 점으로 찍습니다.':'등호가 없어 끝점은 빈 점입니다.'}`,
        `따라서 ${tex(answerTex)}`];
      return{q,choices:sh.map(o=>`<span class="cs">${o.h}</span>`),raw:true,layout:'two',ans,sol,answerTex};
    }
  },

  /* ================================================================
     영역 C. 도형의 방정식 (좌표평면 ★)
     ================================================================ */
  { id:'u10', tag:'10번', area:'C', title:'두 점 사이의 거리', src:'2023~2026 매회 11번 계열', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['두 점 사이의 거리','원점에서의 거리','실생활 상황 (두 지점)']},
      {k:'x1',label:'A의 x',min:-3,max:4},{k:'y1',label:'A의 y',min:-3,max:4},{k:'tri',label:'가로·세로 차',sel:['3,4','4,3','6,8','8,6','1,1','2,2']}],
    def:{kind:'두 점 사이의 거리',x1:1,y1:1,tri:'3,4'},
    rand(){return{kind:pick(['두 점 사이의 거리','두 점 사이의 거리','원점에서의 거리']),
      x1:rnd(-2,3),y1:rnd(-2,3),tri:pick(['3,4','4,3','3,4','4,3','6,8','8,6'])};},
    build(p){
      const kind=p.kind||'두 점 사이의 거리';
      const org=kind==='원점에서의 거리';
      const[dx,dy]=p.tri.split(',').map(Number);
      const bx=org?0:p.x1,by=org?0:p.y1;                       // 원점 유형이면 A를 원점으로
      const x2=bx+dx,y2=by+dy,d2=dx*dx+dy*dy,d=Math.sqrt(d2);
      const ch=GS.isInt(d)?numChoices(d):pickChoices(sqrtTex(d2),[sqrtTex(d2+1),sqrtTex(d2-1),nf(dx+dy)],k=>sqrtTex(d2+k+1));
      const spot=pick(['두 학교','두 정류장','두 가게','도서관과 우체국']);
      const q=org
        ?`좌표평면 위의 원점 ${tex('\\mathrm{O}')}와 점 ${tex(`\\mathrm{B}${pr(x2,y2)}`)} 사이의 거리는?`
        :(kind==='실생활 상황 (두 지점)'
          ?`그림은 어느 ${spot}의 위치를 좌표평면 위에 두 점 ${tex(`\\mathrm{A}${pr(bx,by)}`)}, ${tex(`\\mathrm{B}${pr(x2,y2)}`)}로 나타낸 것이다. 두 점 ${tex('\\mathrm{A}')}, ${tex('\\mathrm{B}')} 사이의 거리는?`
          :`좌표평면 위의 두 점 ${tex(`\\mathrm{A}${pr(bx,by)}`)}, ${tex(`\\mathrm{B}${pr(x2,y2)}`)} 사이의 거리는?`);
      p={...p,x1:bx,y1:by};
      const xmin=Math.min(p.x1,x2,0)-1,xmax=Math.max(p.x1,x2,0)+1,ymin=Math.min(p.y1,y2,0)-1,ymax=Math.max(p.y1,y2,0)+1;
      const items=[{t:'seg',x1:p.x1,y1:p.y1,x2,y2},{t:'seg',x1:p.x1,y1:p.y1,x2,y2:p.y1,color:GREEN,width:3,dash:'8 6'},{t:'seg',x1:x2,y1:p.y1,x2,y2,color:GREEN,width:3,dash:'8 6'},
        {t:'pt',x:p.x1,y:p.y1,label:'A',guide:true,lx:-26,ly:-12},{t:'pt',x:x2,y:y2,label:'B',guide:true},
        {t:'text',x:(p.x1+x2)/2,y:p.y1-0.75,s:nf(dx),size:20,color:GREEN,anchor:'middle'},{t:'text',x:x2+0.35,y:(p.y1+y2)/2,s:nf(dy),size:20,color:GREEN}];
      const figure=fig(planeSVG({xmin,xmax,ymin,ymax,s:34,maxW:420},items));
      const sol=[`가로 차 : ${tex(`${nf(x2)}-${par(p.x1)}=${nf(dx)}`)}, 세로 차 : ${tex(`${nf(y2)}-${par(p.y1)}=${nf(dy)}`)} (초록 점선)`,
        `${tex(`\\overline{\\mathrm{AB}}=\\sqrt{${nf(dx)}^2+${nf(dy)}^2}=\\sqrt{${nf(dx*dx)}+${nf(dy*dy)}}=\\sqrt{${nf(d2)}}=${sqrtTex(d2)}`)}`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:sqrtTex(d2)};
    }
  },
  { id:'u11', tag:'11번', area:'C', title:'선분의 내분점', src:'2023~2026 매회 11번', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['수직선','좌표평면','중점 (수직선)','중점 (좌표평면)']},{k:'m',label:'m',min:1,max:4},{k:'n',label:'n',min:1,max:5},
      {k:'a',label:'[수직선] A의 좌표',min:-3,max:5},{k:'t',label:'[수직선] 한 조각 길이',min:1,max:2},
      {k:'x1',label:'[좌표] A의 x',min:-5,max:3},{k:'y1',label:'[좌표] A의 y',min:-5,max:3},{k:'tx',label:'[좌표] 조각 가로',min:-2,max:2},{k:'ty',label:'[좌표] 조각 세로',min:-2,max:2}],
    def:{kind:'좌표평면',m:1,n:2,a:1,t:1,x1:-2,y1:-1,tx:2,ty:1},
    /* 손으로 조각을 하나씩 짚어 셀 수 있는 난이도로 맞춘다.
       - 조각 수(m+n)가 많으면 한 조각 길이를 1로 두어 눈금을 그대로 세면 답이 나오게 한다
       - 수직선의 A는 0 이상, 좌표평면의 B는 격자 안(±5)에 머물게 한다  (기출 : A(1), B(9)를 3:5 등) */
    rand(){
      let m=rnd(1,4),n=rnd(1,5);if(n===m&&Math.random()<0.5)n=m+1;
      /* 기출의 비는 늘 기약비(3:5, 4:3, 2:1 …)이므로 약분해 둔다 */
      const gcd=(a,b)=>b===0?a:gcd(b,a%b);const g=gcd(m,n);m=m/g;n=n/g;
      const sum=m+n;
      const t=sum>=4?1:pick([1,2]);
      const step=sum>=5?1:pick([1,2]);
      const tx=pick([-step,step]),ty=pick([-step,step]);
      const pickStart=d=>{const span=Math.abs(d)*sum;let lo,hi;
        if(d>0){lo=-5;hi=5-span;}else{lo=-5+span;hi=5;}
        if(lo>hi){lo=hi=Math.round((lo+hi)/2);}
        return rnd(lo,hi);};
      return{kind:pick(['수직선','수직선','좌표평면','좌표평면','중점 (수직선)','중점 (좌표평면)']),
        m,n,a:rnd(0,3),t,x1:pickStart(tx),y1:pickStart(ty),tx,ty};},
    build(p){
      /* 중점은 1:1 내분점과 같다 — m, n 을 1로 고정하고 문장만 '중점'으로 바꾼다 (2022-1회 11번) */
      const mid=(p.kind||'').indexOf('중점')===0;
      if(mid)p={...p,m:1,n:1,kind:p.kind.indexOf('수직선')>=0?'수직선':'좌표평면'};
      const{m,n}=p;
      if(p.kind==='수직선'){
        const b=p.a+p.t*(m+n),P=p.a+p.t*m;const ch=numChoices(P);
        const q=mid
          ?`수직선 위의 두 점 ${tex(`\\mathrm{A}(${nf(p.a)})`)}, ${tex(`\\mathrm{B}(${nf(b)})`)}에 대하여 선분 AB의 중점의 좌표는?`
          :`수직선 위의 두 점 ${tex(`\\mathrm{A}(${nf(p.a)})`)}, ${tex(`\\mathrm{B}(${nf(b)})`)}에 대하여 선분 AB를 ${tex(`${nf(m)}:${nf(n)}`)}으로 내분하는 점 P의 좌표는?`;
        const figure=fig(divSVG(p.a,b,m,n));
        const sol=[`조각 세기 : 선분 길이 ${tex(`${nf(b)}-${par(p.a)}=${nf(b-p.a)}`)}를 ${tex(`${nf(m)}+${nf(n)}=${nf(m+n)}`)}조각으로 나누면 한 조각은 ${tex(nf(p.t))}`,
          `A에서 ${tex(nf(m))}조각 : ${tex(`${nf(p.a)}+${nf(m)}\\times ${nf(p.t)}=${nf(P)}`)}`,
          `공식 확인 : ${tex(`\\dfrac{${nf(m)}\\times ${par(b)}+${nf(n)}\\times ${par(p.a)}}{${nf(m)}+${nf(n)}}=\\dfrac{${nf(m*b+n*p.a)}}{${nf(m+n)}}=${nf(P)}`)}`];
        return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:nf(P)};
      }
      if(p.tx===0&&p.ty===0)return{err:'조각의 가로·세로가 모두 0이면 A와 B가 같은 점이 됩니다.'};
      const x2=p.x1+p.tx*(m+n),y2=p.y1+p.ty*(m+n),sx=p.x1+p.tx*m,sy=p.y1+p.ty*m;
      const ch=coordChoices(sx,sy);
      const q=mid
        ?`좌표평면 위의 두 점 ${tex(`\\mathrm{A}${pr(p.x1,p.y1)}`)}, ${tex(`\\mathrm{B}${pr(x2,y2)}`)}에 대하여 선분 ${tex('\\mathrm{AB}')}의 중점의 좌표는?`
        :`좌표평면 위의 두 점 ${tex(`\\mathrm{A}${pr(p.x1,p.y1)}`)}, ${tex(`\\mathrm{B}${pr(x2,y2)}`)}에 대하여 선분 ${tex('\\mathrm{AB}')}를 ${tex(`${nf(m)}:${nf(n)}`)}으로 내분하는 점의 좌표는?`;
      const lim=Math.max(5,Math.abs(p.x1),Math.abs(x2),Math.abs(p.y1),Math.abs(y2))+1;
      const items=[{t:'seg',x1:p.x1,y1:p.y1,x2,y2},{t:'pt',x:p.x1,y:p.y1,label:'A',guide:true},{t:'pt',x:x2,y:y2,label:'B',guide:true}];
      const figure=fig(planeSVG({xmin:-lim,xmax:lim,ymin:-lim,ymax:lim,s:Math.min(34,Math.floor(340/lim))},items));
      const sol=[`먼저 A에서 B까지 <b>가로로 몇 칸, 세로로 몇 칸</b> 가는지 눈금을 셉니다 : 가로 ${nf(p.tx*(m+n))}칸, 세로 ${nf(p.ty*(m+n))}칸`,
        `이것을 ${tex(`${nf(m)}+${nf(n)}=${nf(m+n)}`)}조각으로 똑같이 나누면 한 조각은 <b>가로 ${nf(p.tx)}칸, 세로 ${nf(p.ty)}칸</b>입니다.`,
        `A에서 ${tex(nf(m))}조각만큼만 갑니다 : ${tex(`(${nf(p.x1)}+${nf(p.tx)}\\times ${nf(m)},\\ ${nf(p.y1)}+${nf(p.ty)}\\times ${nf(m)})=${pr(sx,sy)}`)}`,
        `공식으로 확인 : ${tex('x')}는 ${tex(`\\dfrac{${nf(m)}\\times ${par(x2)}+${nf(n)}\\times ${par(p.x1)}}{${nf(m+n)}}=${nf(sx)}`)} , ${tex('y')}는 ${tex(`\\dfrac{${nf(m)}\\times ${par(y2)}+${nf(n)}\\times ${par(p.y1)}}{${nf(m+n)}}=${nf(sy)}`)}`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:pr(sx,sy),layout:'two'};
    }
  },
  { id:'u12', tag:'12번', area:'C', title:'점과 직선 사이의 거리', src:'2025~2026 12번', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['원점과 직선','점과 직선']},
      {k:'ab',label:'x, y 계수',sel:['3,4','4,3']},{k:'d',label:'정답(거리)',min:1,max:4},{k:'sg',label:'상수항 부호',sel:['−','+']},
      {k:'px',label:'[점과 직선] 점의 x',min:-4,max:4},{k:'py',label:'[점과 직선] 점의 y',min:-4,max:4}],
    def:{kind:'원점과 직선',ab:'4,3',d:3,sg:'−',px:1,py:1},   // 기출(2025-1·2026-1·2026-2)은 모두 원점에서의 거리 → 랜덤은 원점만
    rand(){return{kind:'원점과 직선',ab:pick(['3,4','4,3']),d:rnd(1,4),sg:pick(['−','−','+']),px:nz(-3,3),py:nz(-3,3)};},
    build(p){
      const kind=p.kind||'원점과 직선';
      /* ── 원점이 아닌 점에서의 거리 : 상수항을 거꾸로 맞춰 답이 정수가 되게 한다 ── */
      if(kind==='점과 직선'){
        const[a,b]=p.ab.split(',').map(Number);
        const c=5*p.d-(a*p.px+b*p.py);
        const line=`${nf(a)}x+${nf(b)}y${tail(c)}=0`,ch=numChoices(p.d);
        const val=a*p.px+b*p.py+c;
        const Fx=p.px-a*val/25,Fy=p.py-b*val/25;
        const lim=Math.max(5,Math.abs(p.px)+2,Math.abs(p.py)+2,Math.ceil(Math.abs(Fx))+1,Math.ceil(Math.abs(Fy))+1);
        const items=[{t:'fn',f:x=>(-a*x-c)/b},{t:'seg',x1:p.px,y1:p.py,x2:Fx,y2:Fy,color:RED,dash:'8 6',width:3.4},
          {t:'pt',x:p.px,y:p.py,label:'P',guide:true},{t:'pt',x:Fx,y:Fy,r:6}];
        return{q:`점 ${tex(`\\mathrm{P}${pr(p.px,p.py)}`)}와 직선 ${tex(line)} 사이의 거리는?`,
          figure:fig(planeSVG({xmin:-lim,xmax:lim,ymin:-lim,ymax:lim,s:Math.min(32,Math.floor(340/lim))},items)),
          choices:ch.list,ans:ch.ans,answerTex:nf(p.d),
          sol:[`공식 : 점 ${tex('(x_1,y_1)')}과 직선 ${tex('ax+by+c=0')} 사이의 거리는 ${tex('\\dfrac{|ax_1+by_1+c|}{\\sqrt{a^2+b^2}}')}`,
            `위 : ${tex(`|${nf(a)}\\times${par(p.px)}+${nf(b)}\\times${par(p.py)}${tail(c)}|=|${nf(val)}|=${nf(Math.abs(val))}`)}`,
            `아래 : ${tex(`\\sqrt{${nf(a)}^2+${nf(b)}^2}=\\sqrt{${nf(a*a+b*b)}}=5`)}`,
            `따라서 ${tex(`\\dfrac{${nf(Math.abs(val))}}{5}=${nf(p.d)}`)} (그림의 빨간 점선 길이)`]};
      }
      const[a,b]=p.ab.split(',').map(Number),c=(p.sg==='−'?-1:1)*5*p.d;
      const line=`${nf(a)}x+${nf(b)}y${tail(c)}=0`;const ch=numChoices(p.d);
      const q=`원점과 직선 ${tex(line)} 사이의 거리는?`;
      const Fx=-a*c/25,Fy=-b*c/25,xi=-c/a,yi=-c/b;
      const xmin=Math.floor(Math.min(0,xi,Fx))-1,xmax=Math.ceil(Math.max(0,xi,Fx))+1,ymin=Math.floor(Math.min(0,yi,Fy))-1,ymax=Math.ceil(Math.max(0,yi,Fy))+1;
      const len=Math.sqrt(Fx*Fx+Fy*Fy);const u=[-Fx/len,-Fy/len],v=[b/5,-a/5];
      const items=[{t:'fn',f:x=>(-a*x-c)/b},{t:'seg',x1:0,y1:0,x2:Fx,y2:Fy,color:RED,dash:'8 6',width:3.4},{t:'rangle',x:Fx,y:Fy,u,v},{t:'pt',x:Fx,y:Fy,r:6},
        /* 직선 이름 글자 : 오른쪽 끝을 넘으면 안쪽으로 당겨 오른쪽 정렬한다 (그림 밖으로 잘리지 않게) */
        {t:'text',x:(xi+0.3+line.length*0.3>xmax-0.1)?xmax-0.1:xi+0.3,y:yi*0.5+0.3,s:line.replace('=0','=0'),size:18,anchor:(xi+0.3+line.length*0.3>xmax-0.1)?'end':'start'}];
      const figure=fig(planeSVG({xmin,xmax,ymin,ymax,s:34,maxW:420},items));
      const sol=[`공식에 넣습니다 : ${tex(`\\dfrac{|${nf(c)}|}{\\sqrt{${nf(a)}^2+${nf(b)}^2}}`)}`,
        `${tex(`=\\dfrac{${nf(Math.abs(c))}}{\\sqrt{${nf(a*a)}+${nf(b*b)}}}=\\dfrac{${nf(Math.abs(c))}}{5}=${nf(p.d)}`)} (그림의 빨간 점선 길이)`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:nf(p.d)};
    }
  },
  { id:'u13', tag:'13번', area:'C', title:'원의 방정식', src:'2021~2026 기출 13번', coord:true, gridMix:true, keepEdits:['ask','dir','a','b','r'],   /* keepEdits : 이 조건을 바꿔도 글을 고친 카드의 고친 부분은 지킨다(고치지 않은 부분만 새 문제로 바뀐다) */   /* gridMix : [전체 다시 섞기]가 그림 모양(격자 있음/없음)도 절반씩 섞는다 */
    /* 문제 종류는 6가지 : 반지름 주어짐 · x축에 접함 · y축에 접함 · 원점을 지나는 원 · x축·y축에 동시에 접함 · 원과 직선의 접점.
       접하는 원은 반지름 r 로 중심을 정한다(x축 접함 → 중심 y = ±r, y축 접함 → 중심 x = ±r, 부호는 입력한 중심 값의 부호를 따른다).
       그래서 반지름을 고치면 그림 속 원의 크기가 실제로 바뀐다. 옛 저장본의 '원점을 지남'·'지름의 양 끝점'은 '반지름 주어짐'으로 읽는다.
       새 종류 '원점을 지나는 원'(2026-12-25)은 옛 이름 '원점을 지남'과 일부러 다르게 지었다 — 같은 이름을 쓰면 저장해 둔 옛 카드의 문제가 바뀐다. */
    fields:[{k:'kind',label:'문제 종류',sel:['반지름 주어짐','x축에 접함','y축에 접함','원점을 지나는 원','x축·y축에 동시에 접함','원과 직선의 접점']},
      {k:'a',label:'중심 x',min:-4,max:4},{k:'b',label:'중심 y',min:-4,max:4},{k:'r',label:'반지름 r',min:1,max:4},{k:'dir',label:'[접점] 직선 종류',sel:['x=a','y=a']},
      {k:'ask',label:'[접점] 구할 것',sel:TAN_ASK},
      {k:'grid',label:'그림 모양',sel:['시험지 모양(격자 없음)','격자 있음']}],
    /* 그림 모양 : 기출 13번은 모눈 없이 축과 점선·값만 그린다(js/ui/examFig.js 와 같은 그림). '격자 있음'은 모눈을 세는 연습용.
       rand() 가 둘을 섞어 내고, 옛 저장본(grid 없음)은 예전 모양(격자 있음)으로 읽는다. */
    def:{kind:'반지름 주어짐',a:1,b:2,r:3,dir:'x=a',ask:TAN_ASK[0],grid:'시험지 모양(격자 없음)'},
    /* 조건 상자 안내 : 종류마다 어떤 칸이 어떻게 쓰이는지 (접하는 원은 중심 한쪽이 반지름으로 정해진다) */
    /* 조건 상자에서 '구할 것'(ask)을 고르면 그 갈래가 성립하도록 직선과 같은 방향의 중심 좌표를 가장 가까운 값으로 맞춘다
       (접할 때 자연수 k → c0−r≤0<c0+r · 만나지 않을 때 최솟값 → c0−r≤1, c0+r≥0). 맞추지 않으면 '최댓값' 같은 다른 갈래로 바뀌어 읽힌다.
       숫자 칸(중심·반지름·방향)을 직접 고칠 때는 사용자가 쓴 숫자를 지키고 안내 줄만 보여 준다. */
    fix(p,k){
      if(k!=='ask'||p.kind!=='원과 직선의 접점')return p;
      const r=Math.max(1,Math.round(p.r)||1),key=p.dir==='x=a'?'a':'b',c0=Math.round(p[key])||0,want=tanAskNorm(p.ask);
      if(TAN_KEY[tanEff(c0,r,p.ask)]===want)return p;
      let lo,hi;if(want===TAN_ASK[0]){lo=1-r;hi=r;}else if(want===TAN_ASK[5]){lo=-r;hi=r+1;}else return p;
      return{...p,[key]:Math.max(lo,Math.min(hi,c0))};
    },
    hint(p){
      const r=Math.max(1,Math.round(p.r)||1);
      if(p.kind==='x축에 접함')return `x축에 접하는 원은 중심에서 x축까지의 거리가 곧 반지름이라, 중심 y는 반지름에 맞춰 ${r} 또는 −${r}로 자동 정해집니다. 중심 y 칸은 위(+)·아래(−) 부호만 쓰이고, 중심 x와 반지름 r 은 마음대로 바꿀 수 있습니다. 중심을 자유롭게 옮기려면 '반지름 주어짐'을 고르세요.`;
      if(p.kind==='y축에 접함')return `y축에 접하는 원은 중심에서 y축까지의 거리가 곧 반지름이라, 중심 x는 반지름에 맞춰 ${r} 또는 −${r}로 자동 정해집니다. 중심 x 칸은 오른쪽(+)·왼쪽(−) 부호만 쓰이고, 중심 y와 반지름 r 은 마음대로 바꿀 수 있습니다. 중심을 자유롭게 옮기려면 '반지름 주어짐'을 고르세요.`;
      if(p.kind==='x축·y축에 동시에 접함')return `두 축에 모두 접하는 원은 중심에서 두 축까지의 거리가 모두 반지름이라, 중심 x·y의 크기는 반지름 ${r}에 맞춰 자동 정해집니다. 중심 x·y 칸은 부호(오른쪽·왼쪽, 위·아래)만 쓰입니다.`;
      if(p.kind==='원점을 지나는 원'){const[a,b]=originCenter(p.a,p.b);return `반지름이 정수가 되는 중심만 씁니다 : (±3, ±4) · (±4, ±3) 또는 축 위의 점. 다른 숫자를 쓰면 부호를 지켜 가까운 꼴로 바꿉니다(지금 중심 (${a}, ${b})). 중심 x나 y 한쪽을 0으로 두면 축 위의 점이 됩니다. 반지름은 중심으로 정해지므로 반지름 칸은 쓰이지 않습니다.`;}
      if(p.kind==='원과 직선의 접점'){
        const a=Math.round(p.a)||0,b=Math.round(p.b)||0,c0=p.dir==='x=a'?a:b,eff=tanEff(c0,r,p.ask);
        const want=TAN_KEY[eff],cur=tanAskNorm(p.ask);
        const why=want!==cur?` ⚠️ 고른 '구할 것'은 지금 중심·반지름으로는 답이 하나로 정해지지 않아 '${want}'으로 바꿔 냅니다(접할 때 자연수는 두 접선 중 자연수가 하나만 남을 때, 만나지 않을 때 최솟값은 1 이하부터 시작할 때만 가능).`:'';
        return '기출 13번(접할 때 자연수 a), 11번(서로 다른 두 점에서 만날 때)과 같은 갈래입니다. 중심 x·y 를 0 으로 두면 기출처럼 원점 중심(a), 하나라도 0 이 아니면 중심을 옮긴 같은 문제(k)가 됩니다. 구할 것 : 접할 때(자연수 k · 최댓값 · 최솟값) / 두 점에서 만날 때(최댓값 · 최솟값) / 만나지 않을 때 자연수 최솟값. 고르면 그림의 직선이 그 답의 자리에 그려집니다.'+why;
      }
      return '';
    },
    rand(){const kind=pick(['반지름 주어짐','반지름 주어짐','x축에 접함','y축에 접함','원점을 지나는 원','x축·y축에 동시에 접함','원과 직선의 접점']);
      let r=rnd(1,3);let a=nz(-3,3),b=nz(-3,3);
      if(kind==='x축에 접함')b=b<0?-r:r;
      if(kind==='y축에 접함')a=a<0?-r:r;
      if(kind==='x축·y축에 동시에 접함'){r=rnd(1,4);a=a<0?-r:r;b=b<0?-r:r;}
      if(kind==='원점을 지나는 원'){
        if(Math.random()<1/3){const n=nz(-4,4);[a,b]=pick([[n,0],[0,n]]);}   // 3번에 1번은 중심이 축 위
        else{const s=pick([[3,4],[4,3]]);a=s[0]*pick([1,-1]);b=s[1]*pick([1,-1]);}
        r=Math.round(Math.sqrt(a*a+b*b));
      }
      const grid=pick(['시험지 모양(격자 없음)','격자 있음']);
      if(kind==='원과 직선의 접점'){
        /* 기출은 중심이 원점이라 6할은 원점(양수 a · 두 점에서 만날 때 · 만나지 않을 때), 나머지는 중심을 옮긴 같은 갈래.
           고른 갈래가 하나의 답으로 정해지는 조건이어야 하므로 맞을 때까지 다시 뽑는다 */
        const dir=pick(['x=a','y=a']);let rr=rnd(2,3),ask=pick(TAN_ASK.concat([TAN_ASK[0]]));
        const origin=Math.random()<0.6;
        for(let t=0;t<60;t++){
          rr=rnd(2,3);ask=pick(TAN_ASK.concat([TAN_ASK[0]]));
          const aa=origin?0:rnd(-3,3),bb=origin?0:rnd(-3,3);
          if(!origin&&!aa&&!bb)continue;
          const c0=dir==='x=a'?aa:bb,eff=tanEff(c0,rr,ask);
          if(TAN_KEY[eff]===ask)return{kind,a:aa,b:bb,r:rr,dir,ask,grid};
        }
        return{kind,a:0,b:0,r:rr,dir,ask:TAN_ASK[0],grid};
      }
      return{kind,a,b,r,dir:pick(['x=a','x=a','y=a']),ask:TAN_ASK[0],grid};},
    build(p){
      const exam=p.grid==='시험지 모양(격자 없음)'&&typeof examFigSVG==='function';
      if(p.kind==='원과 직선의 접점'){
        const r=Math.max(1,Math.round(p.r)||1),r2=r*r,a=Math.round(p.a)||0,b=Math.round(p.b)||0,vert=p.dir==='x=a',origin=!a&&!b;
        const c0=vert?a:b,eff=tanEff(c0,r,p.ask),nm=origin?'a':'k';
        const kv={P:c0+r,Tmax:c0+r,Tmin:c0-r,R:c0+r-1,Rm:c0-r+1,N:c0+r+1}[eff];
        const lo=c0-r,hi=c0+r,line=(vert?'x=':'y=')+nm;
        const eq=origin?`x^2+y^2=${nf(r2)}`:`(${xm(a)})^2+(${ym(b)})^2=${nf(r2)}`;
        const eqTxt=origin?`x²+y²=${nf(r2)}`:`(x${a?(a<0?'+'+(-a):'−'+a):''})²+(y${b?(b<0?'+'+(-b):'−'+b):''})²=${nf(r2)}`;
        const natural=kv>=1;
        const cond={P:'한 점에서 만날 때',Tmax:'한 점에서 만날 때',Tmin:'한 점에서 만날 때',R:'서로 다른 두 점에서 만날 때',Rm:'서로 다른 두 점에서 만날 때',N:'만나지 않을 때'}[eff];
        const askTxt={P:`자연수 ${tex(nm)}의 값은?`,Tmax:`${tex(nm)}의 최댓값은?`,Tmin:`${tex(nm)}의 최솟값은?`,R:`${natural?'자연수':'정수'} ${tex(nm)}의 최댓값은?`,Rm:`${natural?'자연수':'정수'} ${tex(nm)}의 최솟값은?`,N:`자연수 ${tex(nm)}의 최솟값은?`}[eff];
        const ch=numChoices(kv);
        const q=`직선 ${tex(line)}와 원 ${tex(eq)}가 ${cond}, ${askTxt}`;
        const lim=Math.max(Math.abs(a)+r,Math.abs(b)+r,Math.abs(kv))+2;
        const items=[{t:'circle',cx:a,cy:b,r},{t:'pt',x:a,y:b,r:5,color:'#000',guide:!origin},{t:'text',x:-lim+0.2,y:-lim+0.8,s:eqTxt,size:origin?19:17}];   // 중심에 점을 찍고, 중심이 원점이 아니면 두 축으로 점선과 좌표를 쓴다
        if(vert)items.push({t:'vline',x:kv,label:line,dash:'',color:NAVY});else items.push({t:'hline',y:kv,label:line,dash:'',color:NAVY});
        if(eff==='P'||eff==='Tmax'||eff==='Tmin')items.push(vert?{t:'seg',x1:a,y1:b,x2:kv,y2:b,color:GREEN,width:4,dash:'9 6'}:{t:'seg',x1:a,y1:b,x2:a,y2:kv,color:GREEN,width:4,dash:'9 6'});
        const exN=exam&&examFigSVG({graph:{type:'circle_line',r,h:a,k:b,lineType:vert?'v':'h',lineVal:kv,lbl:nm}});
        const figure=exN?fig(exN):fig(planeSVG({xmin:-lim,xmax:lim,ymin:-lim,ymax:lim,s:Math.min(32,Math.floor(380/(2*lim)))},items));
        const dir0=vert?'가로':'세로',ax=vert?'x':'y';
        const s1=origin?`원 ${tex(eq)} 의 중심은 원점이고, 우변 ${tex(nf(r2))}은 반지름의 제곱이므로 반지름은 ${tex(nf(r))}입니다.`
          :`원 ${tex(eq)} 의 중심은 ${tex(pr(a,b))}, 오른쪽 ${tex(nf(r2))}은 반지름의 제곱이므로 반지름은 ${tex(nf(r))}입니다.`;
        const tanLine=`${vert?'세로':'가로'}선 ${tex(line)}가 원에 접하려면(한 점에서 만나려면) 중심에서 ${dir0}로 딱 반지름 ${nf(r)}칸 떨어져 있어야 합니다. 중심의 ${tex(ax)}좌표 ${par(c0)}에서 ${vert?'오른쪽':'위쪽'}(+)과 ${vert?'왼쪽':'아래쪽'}(−)으로 ${nf(r)}칸 가면 ${tex(`${nm}=${nf(c0)}+${nf(r)}=${nf(hi)}`)} 또는 ${tex(`${nm}=${nf(c0)}-${nf(r)}=${nf(lo)}`)} 입니다.${exN?'':' (초록 점선)'}`;
        const rangeLine=`서로 다른 두 점에서 만나려면 중심에서 직선까지 ${dir0} 거리가 반지름보다 작아야 합니다. 즉 ${tex(nm)}는 ${tex(nf(lo))}와 ${tex(nf(hi))} <b>사이</b>(양 끝은 접하는 곳이라 제외)입니다 : ${tex(`${nf(lo)}<${nm}<${nf(hi)}`)}`;
        let sol;
        if(eff==='P')sol=[s1,tanLine,`${hi>=1&&lo>=1?'':'0 이하인 것은 자연수가 아니므로 빼면, '}자연수인 것은 ${tex(nm+'='+nf(kv))}`];
        else if(eff==='Tmax'||eff==='Tmin')sol=[s1,tanLine,`두 값 중 ${eff==='Tmax'?'큰':'작은'} 것이 ${eff==='Tmax'?'최댓':'최솟'}값이므로 ${tex(nm+'='+nf(kv))}`];
        else if(eff==='R')sol=[s1,rangeLine,`이 범위의 ${natural?'자연수':'정수'} 중 가장 큰 것은 ${tex(nm+'='+nf(kv))}`];
        else if(eff==='Rm')sol=[s1,rangeLine,`이 범위의 ${natural?'자연수':'정수'} 중 가장 작은 것은 ${tex(nm+'='+nf(kv))}`];
        else sol=[s1,`만나지 않으려면 중심에서 직선까지 ${dir0} 거리가 반지름보다 커야 합니다 : ${tex(`${nm}<${nf(lo)}`)} 또는 ${tex(`${nm}>${nf(hi)}`)}`,
            `자연수 ${tex('1, 2, 3, \\cdots')} 중 ${tex(nm+'>'+nf(hi))}를 만족하는 가장 작은 수는 ${tex(nm+'='+nf(kv))}`];
        return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:nf(kv)};
      }
      /* 반지름 r 이 원의 크기를 정한다. 접하는 원은 중심을 r 에 맞춰 옮긴다 (부호는 입력한 중심의 부호) */
      let r=Math.max(1,Math.round(p.r)||1);
      let a=p.a,b=p.b,why;
      const org=p.kind==='원점을 지나는 원',both=p.kind==='x축·y축에 동시에 접함';
      if(org){[a,b]=originCenter(p.a,p.b);r=Math.round(Math.sqrt(a*a+b*b));}   // 반지름은 늘 정수
      const R2=r*r,R=r,Rtx=String(r);
      if(p.kind==='x축에 접함'){b=(p.b<0?-1:1)*r;why=`x축(가로선)에 딱 붙어 있으므로, 중심에서 x축까지의 세로 거리가 곧 반지름입니다. 중심의 y가 ${par(b)}이니 길이는 ${nf(r)}입니다.`;}
      else if(p.kind==='y축에 접함'){a=(p.a<0?-1:1)*r;why=`y축(세로선)에 딱 붙어 있으므로, 중심에서 y축까지의 가로 거리가 곧 반지름입니다. 중심의 x가 ${par(a)}이니 길이는 ${nf(r)}입니다.`;}
      else if(both){a=(p.a<0?-1:1)*r;b=(p.b<0?-1:1)*r;why=`x축과 y축에 모두 딱 붙어 있으므로, 중심에서 x축까지의 거리와 y축까지의 거리가 모두 반지름입니다. 길이는 ${nf(r)}입니다.`;}
      else if(org)why=`원점을 지나므로 ${tex('x=0,\\ y=0')}을 넣어도 식이 맞아야 합니다. ${tex(`r^2=${par(-a)}^2+${par(-b)}^2=${nf(a*a)}+${nf(b*b)}=${nf(R2)}`)}`;
      else why=`반지름을 문제에서 바로 주었습니다. 길이는 ${nf(r)}입니다.`;
      const eqOf=(a,b,k)=>org?`${a?`(${xm(a)})`:'x'}^2+${b?`(${ym(b)})`:'y'}^2=${nf(k)}`:`(${xm(a)})^2+(${ym(b)})^2=${nf(k)}`;
      const eq=a===0&&b===0?`x^2+y^2=${nf(R2)}`:eqOf(a,b,R2);
      const cands=[eqOf(-a,-b,R2),eqOf(b,a,R2),eqOf(a,b,(r+1)**2),eqOf(a,b,r),eqOf(-a,b,R2)];
      const ch=pickChoices(eq,cands,k=>eqOf(a,b,R2+k));
      const cond={'원점을 지나는 원':'원점을 지나는','x축·y축에 동시에 접함':'x축과 y축에 동시에 접하는','반지름 주어짐':`반지름의 길이가 ${tex(nf(r))}인`,'x축에 접함':'x축에 접하는','y축에 접함':'y축에 접하는'}[p.kind]||`반지름의 길이가 ${tex(nf(r))}인`;
      const q=`중심의 좌표가 ${tex(pr(a,b))}이고 ${cond} 원의 방정식은?`;
      const lim=Math.ceil(Math.max(Math.abs(a)+R,Math.abs(b)+R))+1;
      /* 기출 그림에는 '중심' 같은 글자 없이 점과 안내 점선만 그려진다 */
      const items=[{t:'circle',cx:a,cy:b,r:R},{t:'pt',x:a,y:b,guide:true,r:7}];
      if(p.kind==='x축에 접함')items.push({t:'seg',x1:a,y1:b,x2:a,y2:0,color:GREEN,width:4,dash:'9 6'},{t:'pt',x:a,y:0,color:GREEN,r:6});
      else if(p.kind==='y축에 접함')items.push({t:'seg',x1:a,y1:b,x2:0,y2:b,color:GREEN,width:4,dash:'9 6'},{t:'pt',x:0,y:b,color:GREEN,r:6});
      else if(both)items.push({t:'seg',x1:a,y1:b,x2:a,y2:0,color:GREEN,width:4,dash:'9 6'},{t:'seg',x1:a,y1:b,x2:0,y2:b,color:GREEN,width:4,dash:'9 6'},{t:'pt',x:a,y:0,color:GREEN,r:6},{t:'pt',x:0,y:b,color:GREEN,r:6});
      else if(org)items.push({t:'seg',x1:a,y1:b,x2:0,y2:0,color:GREEN,width:4,dash:'9 6'},{t:'pt',x:0,y:0,color:GREEN,r:6});
      else items.push({t:'seg',x1:a,y1:b,x2:a+R,y2:b,color:GREEN,width:4,dash:'9 6'},{t:'text',x:a+R/2,y:b<0?b-0.8:b+0.35,s:'r='+nf(R),size:19,color:GREEN,anchor:'middle'});
      const ex2=exam&&examFigSVG({graph:{type:'circle',h:a,k:b,r:R,show:'center'},q:{q:'중심의 좌표가 ('}});
      const figure=ex2?fig(ex2):fig(planeSVG({xmin:-lim,xmax:lim,ymin:-lim,ymax:lim,s:Math.min(34,Math.floor(340/lim)),maxW:420},items));
      const sol=[`원의 기본 모양은 ${tex('(x-a)^2+(y-b)^2=r^2')}입니다. 중심 ${tex(pr(a,b))}를 자리에 넣습니다. (괄호 안 부호는 반대!)`,
        why,
        org?`이 값이 바로 오른쪽에 쓸 수입니다 : <b>${nf(R2)}</b> (이미 제곱한 값이라 다시 제곱하지 않습니다)`
          :`오른쪽에는 반지름을 <b>두 번 곱한 값</b>을 씁니다. ${tex(`${Rtx}\\times${Rtx}=${nf(R2)}`)}`,
        `따라서 ${tex(eq)}`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:eq,layout:'two'};
    }
  },
  { id:'u14', tag:'14번', area:'C', title:'점의 대칭이동 · 평행이동', src:'2023~2026 매회 14번', coord:true,
    fields:[{k:'op',label:'문제 종류',sel:['x축 대칭','y축 대칭','원점 대칭','직선 y=x 대칭','평행이동']},{k:'x',label:'점의 x',min:-5,max:5},{k:'y',label:'점의 y',min:-5,max:5},{k:'dx',label:'[평행이동] x축 방향',min:-4,max:4},{k:'dy',label:'[평행이동] y축 방향',min:-4,max:4}],
    def:{op:'원점 대칭',x:2,y:3,dx:1,dy:2},
    rand(){let dx=rnd(-3,3),dy=rnd(-3,3);if(dx===0)dx=1;if(dy===0)dy=-2;return{op:pick(['x축 대칭','y축 대칭','원점 대칭','직선 y=x 대칭','평행이동','평행이동']),x:nz(-4,4),y:nz(-4,4),dx,dy};},
    build(p){
      let X,Y,how;
      if(p.op==='x축 대칭'){X=p.x;Y=-p.y;how='x축을 접었으니 x는 그대로, y만 부호가 바뀝니다.';}
      else if(p.op==='y축 대칭'){X=-p.x;Y=p.y;how='y축을 접었으니 y는 그대로, x만 부호가 바뀝니다.';}
      else if(p.op==='원점 대칭'){X=-p.x;Y=-p.y;how='원점 대칭은 두 번 접는 것이라 x, y 둘 다 부호가 바뀝니다.';}
      else if(p.op==='직선 y=x 대칭'){X=p.y;Y=p.x;how='직선 y=x 대칭은 x와 y의 자리를 서로 바꿉니다.';}
      else{X=p.x+p.dx;Y=p.y+p.dy;how=`평행이동은 밀기입니다. x에는 x축 방향 값 ${par(p.dx)}를, y에는 y축 방향 값 ${par(p.dy)}를 그대로 더합니다. ${tex(`(${nf(p.x)}+${par(p.dx)},\\ ${nf(p.y)}+${par(p.dy)})`)}`;}
      const q=p.op==='평행이동'
        ?`좌표평면 위의 점 ${tex(pr(p.x,p.y))}을 ${tex('x')}축의 방향으로 ${tex(nf(p.dx))}만큼, ${tex('y')}축의 방향으로 ${tex(nf(p.dy))}만큼 평행이동한 점의 좌표는?`
        :`좌표평면 위의 점 ${tex(pr(p.x,p.y))}을 <b>${p.op.replace(' 대칭','')}</b>에 대하여 대칭이동한 점의 좌표는?`;
      const ch=coordChoices(X,Y);
      const lim=Math.max(6,Math.abs(X)+1,Math.abs(Y)+1);
      const items=[{t:'pt',x:p.x,y:p.y,label:'P',guide:true,r:8}];
      if(p.op==='직선 y=x 대칭')items.push({t:'fn',f:x=>x,color:GREY,width:3,dash:'9 7'},{t:'text',x:lim-1.6,y:lim-0.6,s:'y=x',size:19,color:'#777',italic:true});
      const figure=fig(planeSVG({xmin:-lim,xmax:lim,ymin:-lim,ymax:lim,s:Math.min(34,Math.floor(340/lim))},items));
      const sol=[`점 P의 자리를 먼저 눈으로 찾습니다. x축에서 ${par(p.x)}, y축에서 ${par(p.y)}인 곳입니다.`,how,`따라서 옮겨진 점은 ${tex(pr(X,Y))}입니다.`];
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:pr(X,Y),layout:'one'};
    }
  },

  /* ================================================================
     영역 D. 집합 · 명제 · 함수
     ================================================================ */
  { id:'u15', tag:'15번', area:'D', title:'집합', src:'2023~2026 매회 15번',
    fields:[{k:'kind',label:'문제 종류',sel:['n(A∪B) 개수','n(A∩B) 개수','n(A−B) 개수','n(A) 개수','n(B) 개수','n(A∪B)+n(A∩B)','A∪B 원소','A∩B 원소','A−B 원소 (차집합)','A=B 상수 a','집합 고르기']},
      {k:'nA',label:'n(A)',min:2,max:5},{k:'nB',label:'n(B)',min:2,max:5},{k:'k',label:'겹치는 개수',min:1,max:4},
      {k:'num',label:'원소 종류',sel:['글자 (a, b, c)','숫자 (1, 2, 3)']},
      {k:'seed',label:'문제 번호 (바꾸면 다른 원소·다른 문제)',min:1,max:999}],
    def:{kind:'n(A∪B) 개수',nA:3,nB:3,k:1,num:'숫자 (1, 2, 3)',seed:7},
    /* seed 가 없는 예전 카드에서 문제 번호로만 만드는 종류를 고르면 모든 카드가 같은 문제가 되므로 그때 번호를 정해 준다 */
    fix(p,k){return k==='kind'&&p.seed==null&&(p.kind==='A=B 상수 a'||p.kind==='집합 고르기')?{...p,seed:rnd(1,999)}:p;},
    /* 기출 15번은 1~9 에서 흩어진 3~5개짜리 두 집합(예: {1,3,5,7,9}, {3,4,5,6}) — seed 가 있으면 원소를 그렇게 흩어 뽑는다(seed 없는 예전 저장본은 {a,b,c} 앞에서부터 그대로) */
    rand(){const nA=rnd(3,5),nB=rnd(3,4);
      /* 차집합이 빈 집합이 되지 않도록 겹치는 개수를 n(A) 보다 작게 잡는다 */
      const k=rnd(1,Math.max(1,Math.min(nA-1,nB)));
      return{kind:pick(['n(A∪B) 개수','n(A∪B) 개수','n(A∩B) 개수','n(A−B) 개수','n(A) 개수','n(B) 개수','n(A∪B)+n(A∩B)','n(A∪B)+n(A∩B)','A∪B 원소','A∩B 원소','A−B 원소 (차집합)','A−B 원소 (차집합)','A=B 상수 a','집합 고르기']),
        nA,nB,k,num:pick(['숫자 (1, 2, 3)','숫자 (1, 2, 3)','글자 (a, b, c)']),seed:rnd(1,999)};},
    build(p){
      // 예전 저장본 호환 : ask('합집합'/'교집합') → kind
      const kind=p.kind||(p.ask==='교집합'?'n(A∩B) 개수':'n(A∪B) 개수');
      const rg0=mulberry((p.seed||7)*6271+5);
      /* ── 집합인 것 고르기 (2024-2회 13번) ── */
      if(kind==='집합 고르기'){
        const POS=['7 이하의 자연수의 모임','10보다 작은 짝수의 모임','5의 배수의 모임','12의 약수의 모임','20 이하의 3의 배수의 모임','10 이하의 소수의 모임','1보다 크고 10보다 작은 홀수의 모임','100보다 작은 제곱수의 모임'];
        const NEG=['작은 동물의 모임','유명한 가수의 모임','키가 큰 사람의 모임','예쁜 꽃의 모임','맛있는 음식의 모임','큰 수의 모임','가까운 도시의 모임','잘생긴 배우의 모임','재미있는 과목의 모임','착한 학생의 모임'];
        const asIs=rg0()<0.7,one=asIs?shuffleWith(rg0,POS)[0]:shuffleWith(rg0,NEG)[0];
        const rest=asIs?shuffleWith(rg0,NEG).slice(0,3):shuffleWith(rg0,POS).slice(0,3);
        const chs=shuffleWith(rg0,[one,...rest]),ans=chs.indexOf(one);
        return{qk:'집합 고르기'+chs.slice().sort().join('|'),q:asIs?'다음 중 집합인 것은?':'다음 중 집합이 <b>아닌</b> 것은?',choices:chs,raw:true,layout:'one',ans,answerRaw:one,
          sol:[`집합은 <b>기준이 분명해서</b> 누가 봐도 같은 결과가 나오는 모임입니다. '작다·크다·유명하다·예쁘다' 같은 말은 사람마다 달라 집합이 아닙니다.`,`따라서 ${asIs?'집합인 것':'집합이 아닌 것'}은 '${one}' 입니다.`]};
      }
      /* ── 두 집합이 같을 때 상수 a (2023-1 · 2025-2회 15번) ── */
      if(kind==='A=B 상수 a'){
        const v=shuffleWith(rg0,[1,2,3,4,5,6,7,8,9]).slice(0,3).sort((x,y)=>x-y),idx=Math.floor(rg0()*3),d=1+Math.floor(rg0()*3);
        let plus=rg0()<0.5;if(plus&&v[idx]-d<1)plus=false;
        const a0=plus?v[idx]-d:v[idx]+d,expr=plus?`a+${d}`:`a-${d}`;
        const Aarr=v.map((x,i)=>i===idx?expr:String(x));
        const k0=numChoices(a0);
        return{q:`두 집합 ${tex('A=\\{'+Aarr.join(',\\ ')+'\\}')}, ${tex('B=\\{'+v.join(',\\ ')+'\\}')}에 대하여 ${tex('A=B')}일 때, 상수 ${tex('a')}의 값은?`,choices:k0.list,ans:k0.ans,answerTex:nf(a0),
          sol:[`${tex('A=B')}이면 두 집합의 원소가 <b>똑같아야</b> 합니다.`,`A 에서 이미 정해진 원소를 B 와 맞추면, ${tex(expr)}는 B 의 남은 원소 ${tex(String(v[idx]))}가 되어야 합니다 → ${tex(`${expr}=${v[idx]}`)}`,`따라서 ${tex('a='+nf(a0))}`]};
      }
      if(p.k>Math.min(p.nA,p.nB))return{err:'겹치는 개수는 두 집합 원소 개수보다 클 수 없습니다.'};
      const L=(p.num&&p.num.indexOf('숫자')===0)?'12345678'.split(''):'abcdefg'.split('');
      let A,B;
      if(p.seed!=null){   // 1~9 (또는 a~i) 에서 흩어 뽑기
        const L2=(p.num&&p.num.indexOf('숫자')===0)?'123456789'.split(''):'abcdefghi'.split(''),rgS=mulberry(p.seed*6271+5);
        const items=shuffleWith(rgS,L2).slice(0,p.nA+p.nB-p.k),ord=x=>L2.indexOf(x);
        A=items.slice(0,p.nA).sort((x,y)=>ord(x)-ord(y));B=items.slice(p.nA-p.k).sort((x,y)=>ord(x)-ord(y));
      }else{A=L.slice(0,p.nA);B=[...A.slice(p.nA-p.k),...L.slice(p.nA,p.nA+p.nB-p.k)];}
      const st=arr=>`\\{${arr.join(',\\ ')}\\}`;
      const uni=[...new Set([...A,...B])],inter=A.filter(x=>B.includes(x)),diff=A.filter(x=>!B.includes(x));
      const head=`두 집합 ${tex('A='+st(A))}, ${tex('B='+st(B))}에 대하여 `;

      /* ── 결과 집합 자체를 고르는 형태 (2022-1회 15번) ── */
      if(kind.indexOf('원소')>=0){
        const isU=kind[0]==='A'&&kind.indexOf('∪')>=0;
        const isI=kind.indexOf('∩')>=0, isD=kind.indexOf('−')>=0;
        const target=isU?uni:isI?inter:diff, symbol=isU?'A\\cup B':isI?'A\\cap B':'A-B';
        if(target.length===0)return{err:'결과가 공집합이 됩니다. 겹치는 개수를 줄여 주세요.'};
        const correct=st(target);
        const wrongs=[st(uni),st(inter),st(diff),st(B.filter(x=>!A.includes(x))),st(A),st(B)]
          .filter((s,i,arr)=>s!==correct&&arr.indexOf(s)===i);
        const ch=pickChoices(correct,wrongs,i=>st(L.slice(0,Math.max(1,target.length+((i%2)?1:-1)))));
        return{q:head+`${tex(symbol)}는?`,choices:ch.list,ans:ch.ans,layout:'two',answerTex:correct,
          sol:[isU?`합집합은 두 바구니를 한데 붓고 겹치는 것은 한 번만 씁니다.`
              :isI?`교집합은 <b>양쪽 모두</b>에 들어 있는 것만 고릅니다.`
              :`차집합 ${tex('A-B')}는 <b>A에는 있고 B에는 없는</b> 것만 고릅니다.`,
            `A와 B를 나란히 놓고 하나씩 확인합니다. 겹치는 것은 ${tex(st(inter))}`,
            `따라서 ${tex(symbol+'='+correct)}`]};
      }
      /* ── 원소의 개수만 묻는 형태 (2026-2회 15번 · 2025-1회 14번 계열) ── */
      if(kind==='n(A) 개수'||kind==='n(B) 개수'){
        const name=kind==='n(A) 개수'?'A':'B',S=name==='A'?A:B,ans0=S.length,ch0=numChoices(ans0);
        return{q:head+`${tex(`n(${name})`)}의 값은?`,choices:ch0.list,ans:ch0.ans,answerTex:nf(ans0),
          sol:[`${tex(`n(${name})`)}는 집합 ${name} 안에 들어 있는 <b>원소의 개수</b>를 뜻합니다.`,
            `${tex(name+'='+st(S))}의 원소를 하나씩 세어 봅니다.`,
            `따라서 ${tex(`n(${name})=${nf(ans0)}`)}`]};
      }
      if(kind==='n(A−B) 개수'){
        if(diff.length===0)return{err:'A의 원소가 모두 B에도 있어 차집합이 공집합이 됩니다. 겹치는 개수를 줄여 주세요.'};
        const ans0=diff.length,ch0=numChoices(ans0);
        return{q:head+`${tex('n(A-B)')}의 값은?`,choices:ch0.list,ans:ch0.ans,answerTex:nf(ans0),
          sol:[`${tex('A-B')}는 <b>A에는 있고 B에는 없는</b> 것만 모은 집합입니다.`,
            `A의 원소를 하나씩 보면서 B에도 있는 것(${tex(st(inter))})을 지웁니다 → ${tex('A-B='+st(diff))}`,
            `남은 것을 세면 ${tex('n(A-B)='+nf(ans0))} (계산으로는 ${tex(`${nf(p.nA)}-${nf(p.k)}=${nf(ans0)}`)})`]};
      }
      if(kind==='n(A∪B)+n(A∩B)'){
        const ans0=uni.length+inter.length,ch0=numChoices(ans0);
        return{q:head+`${tex('n(A\\cup B)+n(A\\cap B)')}의 값은?`,choices:ch0.list,ans:ch0.ans,answerTex:nf(ans0),
          sol:[`합집합 : ${tex('A\\cup B='+st(uni))} → ${tex('n(A\\cup B)='+nf(uni.length))}`,
            `교집합 : ${tex('A\\cap B='+st(inter))} → ${tex('n(A\\cap B)='+nf(inter.length))}`,
            `두 개수를 더하면 ${tex(`${nf(uni.length)}+${nf(inter.length)}=${nf(ans0)}`)}`,
            `<b>빠른 방법</b> : 겹친 것을 한 번 빼고 한 번 더했으므로 ${tex('n(A\\cup B)+n(A\\cap B)=n(A)+n(B)')} 입니다. ${tex(`${nf(p.nA)}+${nf(p.nB)}=${nf(ans0)}`)}`]};
      }
      const isU=kind.indexOf('∪')>=0,ans=isU?uni.length:inter.length;const ch=numChoices(ans);
      const sol=isU?[`두 바구니를 부으면 ${tex('A\\cup B='+st(uni))} (겹치는 ${tex(st(inter))}는 한 번만)`,`개수를 세면 ${tex('n(A\\cup B)='+nf(ans))}`,`공식 확인 : ${tex(`${nf(p.nA)}+${nf(p.nB)}-${nf(p.k)}=${nf(ans)}`)}`]
        :[`둘 다에 들어 있는 것만 고르면 ${tex('A\\cap B='+st(inter))}`,`개수를 세면 ${tex('n(A\\cap B)='+nf(ans))}`];
      return{q:head+`${tex(isU?'n(A\\cup B)':'n(A\\cap B)')}의 값은?`,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  },
  { id:'u16', tag:'16번', area:'D', title:'명제', src:'2023~2026 매회 16번',
    fields:[{k:'kind',label:'문제 종류',sel:['명제 고르기','역','대우','부정 (아닌 것)','진리집합','조건과 상수 a','필요·충분조건']},{k:'seed',label:'문제 번호 (바꾸면 다른 문제)',min:1,max:9999}],
    /* v:2 = 늘린 문장 모음(GED_PROP_POOL). v 가 없는 예전 저장본은 옛 문장 모음으로 읽어 같은 문제가 그대로 나온다. 조건을 직접 바꾸는 순간 v:2 가 된다 */
    def:{kind:'명제 고르기',seed:7,v:2},
    fix(p,k){return k==='kind'||k==='seed'?{...p,v:2}:p;},
    rand(){return{kind:pick(['명제 고르기','명제 고르기','역','역','대우','대우','진리집합','진리집합','조건과 상수 a','조건과 상수 a']),seed:rnd(1,9999),v:2};},   // 기출 15·16번 : 부정과 '무슨 조건인가?' 판별은 확인한 기출에 없어 뽑지 않는다(직접 고르면 가능). 필요·충분조건은 상수 a 꼴로만
    build(p){
      const rng=mulberry(p.seed*7919+11);const T=['ㄱ','ㄴ','ㄷ','ㄹ'];
      if(p.kind==='명제 고르기'){
        const P=[tex('2+3=5'),'삼각형의 세 내각의 크기의 합은 '+tex('360^\\circ')+'이다.','4는 짝수이다.','10은 홀수이다.','서울은 대한민국의 수도이다.',tex('1+1=3'),'정사각형의 네 변의 길이는 모두 같다.','12는 5의 배수이다.',tex('7')+'은 소수이다.','한 시간은 60분이다.'];
        const N=['10은 큰 수이다.','잔치국수는 맛있다.','수학은 재미있다.','오늘은 날씨가 좋다.','그 사람은 키가 크다.','이 꽃은 예쁘다.','3은 작은 수이다.','여름은 덥다.'];
        let four;
        if(p.v>=2){   // 기출처럼 [계산식·수] 1 + [도형·상식] 1 + [크다·작다] 1 + [느낌] 1
          const B=GED_PROP_POOL,one=arr=>arr[Math.floor(rng()*arr.length)];
          const yes=([s,t])=>({s,ok:true,why:t?'참인 문장 → 명제':'거짓인 문장 → 거짓이어도 명제'});
          four=[yes(one([...B.calc,...B.num])),yes(one([...B.shape,...B.fact])),
            {s:one(B.size),ok:false,why:`'크다·작다'의 기준이 없음 → 명제 아님`},{s:one(B.feel),ok:false,why:'사람마다 다름 → 명제 아님'}];
        }else{
          const ps=shuffleWith(rng,P).slice(0,2),ns=shuffleWith(rng,N).slice(0,2);
          four=[{s:ps[0],ok:true},{s:ps[1],ok:true},{s:ns[0],ok:false},{s:ns[1],ok:false}];
        }
        const items=shuffleWith(rng,four);
        const okIdx=items.map((it,i)=>it.ok?i:-1).filter(i=>i>=0);const correct=okIdx.map(i=>T[i]).join(', ');
        const pairs=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push(`${T[i]}, ${T[j]}`);
        const others=shuffleWith(rng,pairs.filter(x=>x!==correct)).slice(0,3);const chs=shuffleWith(rng,[correct,...others]).sort();
        const ans=chs.indexOf(correct);
        const q=`명제인 것을 &lt;보기&gt;에서 고른 것은?`;
        const figure=`<div class="fig" style="text-align:left"><div class="boxk"><div style="text-align:center;font-size:.85em;margin-bottom:4px">&lt;보 기&gt;</div>${items.map((it,i)=>`<div>${T[i]}. ${it.s}</div>`).join('')}</div></div>`;
        const sol=[`참·거짓을 정할 수 있는 문장만 고릅니다.`,...items.map((it,i)=>`${T[i]} : ${it.why?it.why:it.ok?'참인지 거짓인지 정할 수 있음 → 명제':'사람마다 다름 → 명제 아님'}`),`따라서 ${correct}`];
        return{q,qk:q+items.map(it=>it.s).sort().join('|'),figure,choices:chs,raw:true,layout:'one',ans,sol,answerRaw:correct};
      }
      if(p.kind==='대우'||p.kind==='역'||p.kind==='부정 (아닌 것)'){
        const mode=p.kind==='역'?'역':(p.kind==='대우'?'대우':'부정');
        const C=(c,e)=>({c,e}),M=(a,b)=>C(tex(a)+'이면',tex(b)+'이다');
        const pool=GED_IMPLY_POOL();
        const e=pool[Math.floor(rng()*pool.length)];const mk=(A,B)=>`${A.c} ${B.e}.`;
        // 역 : 앞뒤만 바꿈 / 대우 : 앞뒤 바꾸고 둘 다 부정 / 부정(이) : 앞뒤 그대로 두고 둘 다 부정
        const target=mode==='역'?mk(e.q,e.p):mode==='대우'?mk(e.nq,e.np):mk(e.np,e.nq);
        const opts=[{s:mk(e.q,e.p),ok:mode==='역'},{s:mk(e.np,e.nq),ok:mode==='부정'},
          {s:mk(e.nq,e.np),ok:mode==='대우'},{s:mk(e.p,e.nq),ok:false}];
        const sh=shuffleWith(rng,opts),ans=sh.findIndex(o=>o.ok);
        const q=`명제 '${mk(e.p,e.q)}'의 ${mode==='대우'?'대우는':mode+'은'}?`;
        const sol=mode==='역'
          ?[`역 = <b>앞뒤만 바꿉니다.</b> 부정하지 않습니다.`,`앞의 '${e.p.e}'와 뒤의 '${e.q.e}'의 자리를 맞바꿉니다.`,`따라서 '${target}'`]
          :mode==='대우'
          ?[`대우 = 앞뒤를 바꾸고 둘 다 부정합니다.`,`뒤의 '${e.q.e}'를 부정해 앞에 놓고, 앞의 '${e.p.e}'를 부정해 뒤에 놓습니다.`,`따라서 '${target}'`]
          :[`부정(이) = <b>앞뒤는 그대로</b> 두고 둘 다 부정합니다.`,`'${e.p.e}'를 부정, '${e.q.e}'를 부정합니다.`,`따라서 '${target}'`];
        return{q,choices:sh.map(o=>o.s),raw:true,layout:'two',ans,sol,answerRaw:target};
      }
      /* ── 기출 꼴 : 일차 조건 p, 이차 조건 q 에서 상수 a (2024-2 · 2025-1 · 2026-1) ── */
      if(p.kind==='조건과 상수 a'){
        const t=Math.floor(rng()*3),pk=(arr)=>arr[Math.floor(rng()*arr.length)],swap=rng()<0.5;
        const ch=(a0)=>numChoices(a0);
        if(t===0){const c=pk([2,3,4,5,6]),a0=c*c,k=ch(a0);
          const cond=swap?`${tex('q')}가 ${tex('p')}이기 위한 <b>필요조건</b>`:`${tex('p')}가 ${tex('q')}이기 위한 <b>충분조건</b>`;
          return{q:`두 조건 ${tex(`p: x-${c}=0`)}, ${tex('q: x^2-a=0')}에 대하여 ${cond}이 되도록 하는 상수 ${tex('a')}의 값은?`,choices:k.list,ans:k.ans,answerTex:nf(a0),
            sol:[`${swap?'필요조건':'충분조건'}이면 '${tex('p')}이면 ${tex('q')}이다'가 참입니다. 즉 ${tex('p')}의 해가 ${tex('q')}의 해이기도 해야 합니다.`,`${tex('p')}의 해는 ${tex(`x=${c}`)} 입니다. 이것을 ${tex('x^2-a=0')}에 넣으면 ${tex(`${c*c}-a=0`)}`,`따라서 ${tex(`a=${a0}`)}`]};}
        if(t===1){const c=pk([2,3,4,5,6]),a0=c-1,k=ch(a0);
          const cond=swap?`${tex('p')}가 ${tex('q')}이기 위한 <b>충분조건</b>`:`${tex('q')}가 ${tex('p')}이기 위한 <b>필요조건</b>`;
          return{q:`두 조건 ${tex(`p: x-${c}=0`)}, ${tex(`q: x^2-ax-${c}=0`)}에 대하여 ${cond}이 되도록 하는 상수 ${tex('a')}의 값은?`,choices:k.list,ans:k.ans,answerTex:nf(a0),
            sol:[`'${tex('p')}이면 ${tex('q')}이다'가 참이어야 합니다. 즉 ${tex('p')}의 해가 ${tex('q')}의 해이기도 해야 합니다.`,`${tex(`x=${c}`)}을 ${tex(`x^2-ax-${c}=0`)}에 넣으면 ${tex(`${c*c}-${c}a-${c}=0`)}, ${tex(`${c}a=${c*c-c}`)}`,`따라서 ${tex(`a=${a0}`)}`]};}
        const c=pk([3,4,5,6,7,8,9]),k=ch(c);
        return{q:`두 조건 ${tex('p')}, ${tex('q')}는 ${tex(`p: x=${c}`)}, ${tex('q: (x-a)^2=0')} 이다. ${swap?tex('q')+'는 '+tex('p'):tex('p')+'는 '+tex('q')}이기 위한 <b>필요충분조건</b>이 되도록 하는 상수 ${tex('a')}의 값은?`,choices:k.list,ans:k.ans,answerTex:nf(c),
          sol:[`필요충분조건이면 두 조건의 해가 정확히 같아야 합니다.`,`${tex('(x-a)^2=0')}의 해는 ${tex('x=a')} 하나뿐입니다. ${tex('p')}의 해는 ${tex(`x=${c}`)}`,`따라서 ${tex(`a=${c}`)}`]};
      }
      /* ── 전체집합에서 조건의 진리집합 (2023-2 · 2024-1회 16번) ── */
      if(p.kind==='진리집합'){
        const n=[8,9,10,12,15][Math.floor(rng()*5)],U=Array.from({length:n},(_,i)=>i+1);
        const odd=rng()<0.2,Ds=[2,3,4,5].filter(d=>Math.floor(n/d)>=2&&n-Math.floor(n/d)>=3),D=Ds[Math.floor(rng()*Ds.length)];
        const keep=odd?(x=>x%2===1):(x=>x%D===0),word=odd?'홀수':(D===2?'짝수':`${D}의 배수`);
        const T=U.filter(keep),sset=arr=>tex('\\{'+arr.join(',\\ ')+'\\}');
        const cand=[T.slice(0,-1),U.filter(x=>!keep(x)),T.map(x=>x+1<=n?x+1:x-1).sort((x,y)=>x-y),T.slice(1),[...T,U.filter(x=>!keep(x))[0]].sort((x,y)=>x-y)]
          .map(a=>a.join(',')).filter((v,i,ar)=>v!==T.join(',')&&v&&ar.indexOf(v)===i);
        const wr=shuffleWith(rng,cand).slice(0,3).map(v=>sset(v.split(',').map(Number)));
        if(wr.length<3||T.length<2)return{err:'보기를 만들지 못했습니다. 문제 번호를 바꿔 보세요.'};
        const correct=sset(T),chs=shuffleWith(rng,[correct,...wr]),ans=chs.indexOf(correct);
        const uTex=rng()<0.5?`\\{x\\mid x\\text{는 ${n} 이하의 자연수}\\}`:`\\{${U.join(',\\ ')}\\}`;
        return{q:`전체집합 ${tex('U='+uTex)}일 때, 조건 <b>'${tex('x')}는 ${word}이다.'</b>의 진리집합은?`,choices:chs,raw:true,layout:'two',ans,answerRaw:correct,
          sol:[`진리집합 = 전체집합의 원소 중에서 조건을 <b>참으로 만드는 것</b>만 모은 집합입니다.`,`1부터 ${n}까지 ${word}를 하나씩 찾으면 ${T.join(', ')}`,`따라서 진리집합은 ${correct}`]};
      }
      const pool=GED_NECSUFF_POOL();
      const e=pool[Math.floor(rng()*pool.length)];const names=['충분조건','필요조건','필요충분조건','어느 조건도 아니다'];
      const q=`두 조건 ${tex('p')} : ${e.p}, ${tex('q')} : ${e.q}에 대하여 ${tex('p')}는 ${tex('q')}이기 위한 무슨 조건인가?`;
      const why=[`${tex('p')}가 맞으면 ${tex('q')}도 반드시 맞지만, 거꾸로는 아닙니다(${tex('p \\Rightarrow q')}만 참). 화살표가 나가는 ${tex('p')}는 충분조건.`,
        `${tex('q')}가 맞으면 ${tex('p')}도 맞지만 거꾸로는 아닙니다(${tex('q \\Rightarrow p')}만 참). 화살표를 받는 ${tex('p')}는 필요조건.`,
        `양쪽 모두 성립합니다(${tex('p \\Leftrightarrow q')}). 필요충분조건.`][e.a];
      return{q,choices:names,raw:true,layout:'two',ans:e.a,sol:[why],answerRaw:names[e.a]};
    }
  },
  { id:'u17a', tag:'17번', area:'D', title:'합성함수', src:'2026-2회 17번 · 2025-1회 16번 계열',
    fields:[{k:'kind',label:'문제 종류',sel:['합성함수 (g∘f)','합성함수 (f∘f)']},{k:'x0',label:'출발 원소 (1~4)',min:1,max:4},{k:'seed',label:'화살표 배치 번호',min:1,max:999}],
    def:{kind:'합성함수 (g∘f)',x0:3,seed:5},
    rand(){return{kind:pick(['합성함수 (g∘f)','합성함수 (g∘f)','합성함수 (g∘f)','합성함수 (f∘f)']),x0:rnd(1,4),seed:rnd(1,999)};},
    build(p){
      /* 합성함수 전용 — 역함수는 u17b 가 맡는다 (예전 저장본의 kind 도 여기서 받아 준다) */
      const kind=(p.kind&&p.kind.indexOf('합성')===0)?p.kind:'합성함수 (g∘f)';
      const rng=mulberry(p.seed*104729+3);const X=[1,2,3,4],Y=['a','b','c','d'],Z=[5,6,7,8];
      const fy=shuffleWith(rng,Y),gz=shuffleWith(rng,Z);
      const fp=X.map((x,i)=>[x,fy[i]]),gp=Y.map((y,i)=>[y,gz[i]]);
      const f=x=>fp.find(q=>q[0]===x)[1],g=y=>gp.find(q=>q[0]===y)[1],finv=y=>fp.find(q=>q[1]===y)[0];
      const x0=Math.min(4,Math.max(1,p.x0));

      /* ── 같은 집합 안에서 두 번 타는 f∘f (2021-2회 17번) ── */
      if(kind==='합성함수 (f∘f)'){
        let hp=X.map((x,i)=>[x,shuffleWith(rng,X)[i]]);
        // 자기 자신으로 가는 화살표가 두 개 이상이면 문제가 싱거워지므로 한 번 섞어 준다
        if(hp.filter(([a,b])=>a===b).length>2)hp=X.map((x,i)=>[x,X[(i+1)%4]]);
        const h=x=>hp.find(q=>q[0]===x)[1];
        const ans=h(h(x0)),chs=X.map(nf);
        return{q:`함수 ${tex('f:X\\to X')}가 그림과 같을 때, ${tex(`(f\\circ f)(${nf(x0)})`)}의 값은?`,
          figure:fig(mapSVG([{name:'X',items:X},{name:'X',items:X}],[{name:'f',pairs:hp}])),
          choices:chs,ans:X.indexOf(ans),answerTex:nf(ans),layout:'one',
          sol:[`${tex('(f\\circ f)')}는 화살표를 <b>두 번</b> 타는 것입니다.`,
            `첫 번째 : ${tex(`f(${nf(x0)})=${nf(h(x0))}`)}`,
            `두 번째 : ${tex(`f(${nf(h(x0))})=${nf(ans)}`)}`,
            `따라서 ${tex(`(f\\circ f)(${nf(x0)})=${nf(ans)}`)}`]};
      }
      if(kind==='합성함수 (g∘f)'){
        const ans=g(f(x0));const chs=Z.map(nf);
        const q=`두 함수 ${tex('f:X\\to Y')}, ${tex('g:Y\\to Z')}가 그림과 같을 때, ${tex(`(g\\circ f)(${nf(x0)})`)}의 값은?`;
        const figure=fig(mapSVG([{name:'X',items:X},{name:'Y',items:Y},{name:'Z',items:Z}],[{name:'f',pairs:fp},{name:'g',pairs:gp}]));
        const sol=[`먼저 ${tex('f')} : ${tex(`f(${nf(x0)})=${f(x0)}`)} (${nf(x0)}에서 나간 화살표가 ${f(x0)}에 도착)`,`다음 ${tex('g')} : ${tex(`g(${f(x0)})=${nf(ans)}`)}`,`따라서 ${tex(`(g\\circ f)(${nf(x0)})=g(f(${nf(x0)}))=${nf(ans)}`)}`];
        return{q,figure,choices:chs,ans:Z.indexOf(ans),sol,answerTex:nf(ans),layout:'one'};
      }
      return{err:'합성함수 종류를 골라 주세요.'};
    }
  },
  { id:'u17b', tag:'17번', area:'D', title:'역함수', src:'2026-1회 17번 · 2025-2회 17번 계열',
    fields:[{k:'ycase',label:'도착 집합',sel:['숫자 (2, 4, 6, 8)','글자 (a, b, c, d)']},
      {k:'x0',label:'도착 원소 자리 (1~4)',min:1,max:4},{k:'seed',label:'화살표 배치 번호',min:1,max:999}],
    def:{ycase:'숫자 (2, 4, 6, 8)',x0:3,seed:5},
    rand(){return{ycase:pick(['숫자 (2, 4, 6, 8)','숫자 (2, 4, 6, 8)','글자 (a, b, c, d)']),x0:rnd(1,4),seed:rnd(1,999)};},
    build(p){
      const rng=mulberry(p.seed*104729+3);
      const X=[1,2,3,4];
      const Y=(p.ycase&&p.ycase.indexOf('글자')===0)?['a','b','c','d']:[2,4,6,8];
      const fy=shuffleWith(rng,Y);const fp=X.map((x,i)=>[x,fy[i]]);
      const finv=y=>fp.find(q=>q[1]===y)[0];
      const x0=Math.min(4,Math.max(1,p.x0));
      const y0=Y[x0-1],ans=finv(y0);const chs=X.map(nf);
      const q=`함수 ${tex('f:X\\to Y')}가 그림과 같을 때, ${tex(`f^{-1}(${y0})`)}의 값은? (단, ${tex('f^{-1}')}는 ${tex('f')}의 역함수이다.)`;
      const figure=fig(mapSVG([{name:'X',items:X},{name:'Y',items:Y}],[{name:'f',pairs:fp}]));
      const sol=[`${tex(`f^{-1}(${y0})`)}는 <b>${y0}에 도착한 화살표가 어디에서 출발했는지</b> 묻는 것입니다.`,
        `화살촉의 반대 방향으로 손가락을 따라가 봅니다.`,
        `${y0}로 가는 화살표는 ${nf(ans)}에서 출발하므로 ${tex(`f^{-1}(${y0})=${nf(ans)}`)}`];
      return{q,figure,choices:chs,ans:X.indexOf(ans),sol,answerTex:nf(ans),layout:'one'};
    }
  },
  { id:'u18a', tag:'18번', area:'D', title:'유리함수의 평행이동', src:'2026-1회 18번 · 2025-1회 18번 계열', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['유리함수 평행이동','유리함수 점근선 (a 구하기)']},
      {k:'k',label:'분자 k',min:-3,max:3},{k:'m',label:'x축 방향 m',min:-4,max:4},{k:'n',label:'y축 방향 n',min:-4,max:4}],
    def:{kind:'유리함수 평행이동',k:2,m:1,n:2},
    rand(){return{kind:pick(['유리함수 평행이동','유리함수 평행이동','유리함수 점근선 (a 구하기)']),k:nz(-3,3),m:nz(-3,3),n:nz(-3,3)};},
    build(p){
      /* 유리함수 전용 — 무리함수는 u18b 가 맡는다 (예전 저장본의 kind 도 여기서 받아 준다) */
      const kind=(p.kind&&p.kind.indexOf('유리함수')===0)?p.kind:'유리함수 평행이동';

      /* ── 점근선으로 상수를 찾는 형태 (2021-2회 18번) ── */
      if(kind==='유리함수 점근선 (a 구하기)'){
        if(p.k===0)return{err:'분자 k는 0이 아니어야 합니다.'};
        const m=p.m,n=p.n,ch2=numChoices(m);
        const fS2=`y=\\dfrac{${nf(p.k)}}{x-a}${tail(n)}`;
        const f2=x=>p.k/(x-m)+n;
        const items2=[{t:'vline',x:m,label:'x='+nf(m)},{t:'hline',y:n,label:'y='+nf(n)},
          {t:'fn',f:f2,from:-9,to:m-0.03,width:4.6},{t:'fn',f:f2,from:m+0.03,to:9,width:4.6},{t:'pt',x:m,y:n,r:6,hollow:true}];
        return{q:`유리함수 ${tex(fS2)}의 그래프의 점근선은 두 직선 ${tex('x='+nf(m))}, ${tex('y='+nf(n))}이다. 상수 ${tex('a')}의 값은?`,
          figure:fig(planeSVG({xmin:-6,xmax:6,ymin:-6,ymax:6,s:32},items2)),
          choices:ch2.list,ans:ch2.ans,answerTex:nf(m),
          sol:[`유리함수 ${tex('y=\\dfrac{k}{x-a}+n')}의 점근선은 ${tex('x=a')}, ${tex('y=n')} 입니다.`,
            `문제에서 세로 점근선이 ${tex('x='+nf(m))}이라고 했으므로 ${tex('a='+nf(m))}`,
            `가로 점근선 ${tex('y='+nf(n))}은 식의 맨 뒤 ${tex(nf(n))}과 이미 맞습니다.`]};
      }
      const m=p.m,n=p.n,ans=m+n,ch=numChoices(ans),irr=false;
      p={...p,type:irr?'무리함수':'유리함수'};
      let fS,base,items,g,sol;
      if(irr){
        fS=`y=\\sqrt{${xm(m)}}${tail(n)}`;base='y=\\sqrt{x}';
        const f=x=>Math.sqrt(x-m)+n;
        g={xmin:Math.min(-2,m-1),xmax:Math.max(7,m+5),ymin:Math.min(-2,n-2),ymax:Math.max(5,n+3),s:34,maxW:430};
        items=[{t:'fn',f:x=>Math.sqrt(x),from:0,color:GREY,dash:'8 6',width:3},{t:'fn',f,from:m,width:5},{t:'pt',x:0,y:0,color:'#8c97a6',r:6},{t:'pt',x:m,y:n,label:'시작점',guide:true,r:8,lx:-8,ly:-16},
          {t:'text',x:Math.min(g.xmax-2.4,4.5),y:Math.sqrt(4.5)+0.5,s:'y=√x',size:18,color:'#777'}];
        sol=[`그래프가 휘어진 모양은 볼 필요가 없습니다. 오직 <b>시작점</b>만 봅니다.`,
          `원래 ${tex('y=\\sqrt{x}')}의 시작점은 원점 ${tex('(0,\\ 0)')}입니다. (회색 점선)`,
          `옮겨진 그래프의 시작점은 ${tex(pr(m,n))}입니다. 원점에서 가로로 ${nf(m)}, 세로로 ${nf(n)}만큼 움직였습니다. → ${tex(`m=${nf(m)},\\ n=${nf(n)}`)}`,
          `따라서 ${tex(`m+n=${nf(m)}+${par(n)}=${nf(ans)}`)}`];
      }else{
        if(p.k===0)return{err:'분자 k는 0이 아니어야 합니다.'};
        fS=`y=\\dfrac{${nf(p.k)}}{${xm(m)}}${tail(n)}`;base=`y=\\dfrac{${nf(p.k)}}{x}`;
        const f=x=>p.k/(x-m)+n;
        g={xmin:-6,xmax:6,ymin:-6,ymax:6,s:32};
        items=[{t:'vline',x:m,label:'x='+nf(m)},{t:'hline',y:n,label:'y='+nf(n)},{t:'fn',f,from:-9,to:m-0.03,width:4.6},{t:'fn',f,from:m+0.03,to:9,width:4.6},{t:'pt',x:m,y:n,r:6,hollow:true}];
        sol=[`그래프 모양은 신경 쓰지 않아도 됩니다. x축, y축 말고 <b>빨간 점선(점근선)</b>만 보면 됩니다.`,
          `세로 점선이 ${tex('x='+nf(m))}에 있습니다. 원래 세로 점선은 y축(x=0)이었으니 ${m>0?'오른쪽':'왼쪽'}으로 ${nf(Math.abs(m))}만큼 밀린 것입니다. → ${tex('m='+nf(m))}`,
          `가로 점선이 ${tex('y='+nf(n))}에 있습니다. 원래는 x축(y=0)이었으니 ${n>0?'위':'아래'}로 ${nf(Math.abs(n))}만큼 밀린 것입니다. → ${tex('n='+nf(n))}`,
          `따라서 ${tex(`m+n=${nf(m)}+${par(n)}=${nf(ans)}`)}`];
      }
      const q=`${p.type} ${tex(fS)}의 그래프는 ${p.type} ${tex(base)}의 그래프를 ${tex('x')}축의 방향으로 ${tex('m')}만큼, ${tex('y')}축의 방향으로 ${tex('n')}만큼 평행이동한 것이다. 두 상수 ${tex('m,\\ n')}에 대하여 ${tex('m+n')}의 값은?`;
      const figure=fig(planeSVG(g,items));
      return{q,figure,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  },
  { id:'u18b', tag:'18번', area:'D', title:'무리함수의 평행이동', src:'2026-2회 18번 · 2025-2회 18번 계열', coord:true,
    fields:[{k:'kind',label:'문제 종류',sel:['무리함수 평행이동','무리함수 시작점']},
      {k:'m',label:'x축 방향 m',min:-4,max:5},{k:'n',label:'y축 방향 n',min:-4,max:6}],
    def:{kind:'무리함수 평행이동',m:2,n:5},
    rand(){return{kind:pick(['무리함수 평행이동','무리함수 평행이동','무리함수 시작점']),m:nz(-2,4),n:nz(-2,5)};},
    build(p){
      const kind=(p.kind&&p.kind.indexOf('무리함수')===0)?p.kind:'무리함수 평행이동';
      const m=p.m,n=p.n;
      const f=x=>Math.sqrt(x-m)+n;
      const g={xmin:Math.min(-2,m-1),xmax:Math.max(7,m+5),ymin:Math.min(-2,n-2),ymax:Math.max(5,n+3),s:34,maxW:430};

      /* ── 시작점 좌표 자체를 묻는 형태 ── */
      if(kind==='무리함수 시작점'){
        const ch3=coordChoices(m,n);
        return{q:`무리함수 ${tex(`y=\\sqrt{${xm(m)}}${tail(n)}`)}의 그래프의 시작점의 좌표는?`,
          figure:fig(planeSVG(g,[{t:'fn',f,from:m,width:5},{t:'pt',x:m,y:n,guide:true,r:8,nolabel:true}])),
          choices:ch3.list,ans:ch3.ans,answerTex:pr(m,n),layout:'two',
          sol:[`${tex('y=\\sqrt{x-m}+n')}의 시작점은 ${tex('(m,\\ n)')} 입니다.`,
            `${tex('x')} 옆의 수는 <b>부호를 뒤집어</b> 읽습니다 : ${tex(xm(m))} → ${tex('m='+nf(m))}`,
            `맨 뒤의 수가 그대로 ${tex('n='+nf(n))} → 시작점 ${tex(pr(m,n))}`]};
      }

      /* ── 평행이동한 양 m, n 을 읽어 m+n 을 구하는 기출 형태 ── */
      const ans=m+n,ch=numChoices(ans);
      const fS=`y=\\sqrt{${xm(m)}}${tail(n)}`;
      const items=[{t:'fn',f:x=>Math.sqrt(x),from:0,color:GREY,dash:'8 6',width:3},{t:'fn',f,from:m,width:5},
        {t:'pt',x:0,y:0,color:'#8c97a6',r:6},{t:'pt',x:m,y:n,label:'시작점',guide:true,r:8,lx:-8,ly:-16},
        {t:'text',x:Math.min(g.xmax-2.4,4.5),y:Math.sqrt(4.5)+0.5,s:'y=√x',size:18,color:'#777'}];
      return{q:`무리함수 ${tex(fS)}의 그래프는 무리함수 ${tex('y=\\sqrt{x}')}의 그래프를 ${tex('x')}축의 방향으로 ${tex('m')}만큼, ${tex('y')}축의 방향으로 ${tex('n')}만큼 평행이동한 것이다. 두 상수 ${tex('m,\\ n')}에 대하여 ${tex('m+n')}의 값은?`,
        figure:fig(planeSVG(g,items)),choices:ch.list,ans:ch.ans,answerTex:nf(ans),
        sol:[`그래프가 휘어진 모양은 볼 필요가 없습니다. 오직 <b>시작점</b>만 봅니다.`,
          `원래 ${tex('y=\\sqrt{x}')}의 시작점은 원점 ${tex('(0,\\ 0)')}입니다. (회색 점선)`,
          `옮겨진 그래프의 시작점은 ${tex(pr(m,n))}입니다. 원점에서 가로로 ${nf(m)}, 세로로 ${nf(n)}만큼 움직였습니다. → ${tex(`m=${nf(m)},\\ n=${nf(n)}`)}`,
          `따라서 ${tex(`m+n=${nf(m)}+${par(n)}=${nf(ans)}`)}`]};
    }
  },

  /* ================================================================
     영역 E. 경우의 수
     ================================================================ */
  { id:'u19', tag:'19번', area:'E', title:'순열', src:'기출 참고 · 순열 연습',
    fields:[{k:'c',label:'문제 종류 (경우)',sel:['4개 중 2개','4개 중 3개','5개 중 2개','3개 중 3개','4개 중 4개','5개 중 3개','6개 중 2개','6개 중 3개']},{k:'seed',label:'상황 번호',min:1,max:62}],
    def:{c:'4개 중 3개',seed:1,v:5,drawSeed:1},
    /* 상황 번호(소재 60여 가지)와 문제 종류(6가지)를 한 바퀴 돌 때까지 겹치지 않게 :
       문항 수가 그 수 이하이면 모두 다르고, 넘으면 한 바퀴를 다 쓴 뒤에야 반복한다(어쩔 수 없을 때만 최소한으로 겹침).
       문제 종류는 같은 횟수끼리는 기출에 나온 것(4개 중 2개·4개 중 3개·5개 중 2개)을 먼저 쓴다. */
    plan(n,opts,used,ex,same){
      const max=opts&&opts.legacy?40:opts&&opts.version&&opts.version<5?60:62;
      const pool=Array.from({length:max},(_,i)=>i+1);
      const u0=(used||[]).map(p=>Math.floor(Number(p.seed)||0)).filter(Boolean);
      if(ex&&ex.seed)u0.push(Math.floor(Number(ex.seed)));
      const kinds=['4개 중 2개', '4개 중 3개', '5개 중 2개', '3개 중 3개', '5개 중 3개', '6개 중 2개'],first=['4개 중 2개', '4개 중 3개', '5개 중 2개'];
      const k0=(same||[]).map(p=>p.c);if(ex&&ex.c)k0.push(ex.c);
      const sd=gedSpread(n,pool,u0),ks=gedSpread(n,kinds,k0,first);
      return sd.map((seed,i)=>({seed,c:ks[i]}));
    },
    // 기출에 반복해서 나온 3종(4P2 · 4P3 · 5P2)에 가중치를 두되, 연습용 확장 유형도 섞는다
    rand(opts){return{c:pick(['4개 중 2개','4개 중 3개','5개 중 2개','4개 중 2개','4개 중 3개','5개 중 2개','3개 중 3개','5개 중 3개','6개 중 2개']),seed:rnd(1,opts&&opts.legacy?40:opts&&opts.version&&opts.version<5?60:62),v:opts&&opts.version?opts.version:5,...(!opts||!opts.version||opts.version>=4?{drawSeed:rnd(1,2147483647)}:{})};},
    build(p){
      const[n,r]=p.c.match(/\d+/g).map(Number);let ans=1;for(let i=0;i<r;i++)ans*=(n-i);
      if(p.v===2||p.v===3||p.v===4||p.v===5){const base=(p.v===5?GED_COUNT_SCENES_V5:p.v===4?GED_COUNT_SCENES_V4:p.v===3?GED_COUNT_SCENES_V3:GED_COUNT_SCENES)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1];const e=p.v>=4?gedCountShuffled(base,p.drawSeed):base;const ch=p.v>=4?gedCountStableChoices(()=>stepChoices(ans,2),p.drawSeed):stepChoices(ans,2);return {q:p.v>=3?`그림과 같이 ${(p.v===5?GED_COUNT_CONTEXTS_V5:GED_COUNT_CONTEXTS)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1][0]} 서로 다른 ${e.name} ${nf(n)}${e.unit}${josa(e.unit,'이','가')} 있다. 이 중에서 ${nf(r)}${e.unit}${josa(e.unit,'을','를')} 골라 ${(p.v===5?GED_COUNT_ORDER_ACTIONS_V5:GED_COUNT_ORDER_ACTIONS)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1](r)} 경우의 수는?`:`그림과 같이 서로 다른 ${e.name} ${nf(n)}${e.unit}${josa(e.unit,'이','가')} 있다. 이 중에서 ${nf(r)}${e.unit}${josa(e.unit,'을','를')} 골라 순서대로 나열하는 경우의 수는?`,figure:gedCountFigure(e,n,r,true,p.v>=3?(p.v===5?GED_COUNT_ORDER_ACTIONS_V5:GED_COUNT_ORDER_ACTIONS)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1](r):null,!!p.studentGrid),choices:ch.list,ans:ch.ans,answerTex:nf(ans),sol:[`순서가 있으므로 순열입니다.`, tex(Array.from({length:r},(_,i)=>nf(n-i)).join('\\times ')+'='+nf(ans))]};}
      const ctx=[{a:'과목별 학습 자료',u:'개',v:'택하여 순서대로 학습하는'},{a:'서로 다른 책',u:'권',v:'택하여 책꽂이에 나란히 꽂는'},{a:'서로 다른 꽃',u:'송이',v:'골라 화단에 순서대로 심는'},{a:'후보',u:'명',v:'뽑아 1등, 2등'+(r===3?', 3등':'')+'을 정하는'},{a:'서로 다른 색의 깃발',u:'개',v:'골라 순서대로 세우는'}];
      const e=ctx[(p.seed-1)%ctx.length];const ch=stepChoices(ans,2);
      const q=`${e.a} ${nf(n)}${e.u}${josa(e.u,'이','가')} 있다. 이 중에서 서로 다른 ${nf(r)}${e.u}${josa(e.u,'을','를')} ${e.v} 경우의 수는?`;
      const fac=Array.from({length:r},(_,i)=>nf(n-i)).join('\\times ');
      const sol=[`순서가 있으므로 순열입니다. ${tex(`{}_{${nf(n)}}\\mathrm{P}_{${nf(r)}}`)}`,`${tex(nf(n))}부터 1씩 줄이며 ${tex(nf(r))}개를 곱합니다 : ${tex(`${fac}=${nf(ans)}`)}`];
      return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  },
  { id:'u20', tag:'20번', area:'E', title:'조합', src:'기출 참고 · 조합 연습',
    fields:[{k:'c',label:'문제 종류 (경우)',sel:['4개 중 2개','5개 중 3개','5개 중 2개','4개 중 3개','6개 중 2개','6개 중 3개','5개 중 4개','6개 중 4개']},{k:'seed',label:'상황 번호',min:1,max:62}],
    def:{c:'5개 중 3개',seed:1,v:5,drawSeed:1},
    /* 상황 번호(소재 60여 가지)와 문제 종류(6가지)를 한 바퀴 돌 때까지 겹치지 않게 :
       문항 수가 그 수 이하이면 모두 다르고, 넘으면 한 바퀴를 다 쓴 뒤에야 반복한다(어쩔 수 없을 때만 최소한으로 겹침).
       문제 종류는 같은 횟수끼리는 기출에 나온 것(4개 중 2개·5개 중 3개·5개 중 2개·4개 중 3개)을 먼저 쓴다. */
    plan(n,opts,used,ex,same){
      const max=opts&&opts.legacy?40:opts&&opts.version&&opts.version<5?60:62;
      const pool=Array.from({length:max},(_,i)=>i+1);
      const u0=(used||[]).map(p=>Math.floor(Number(p.seed)||0)).filter(Boolean);
      if(ex&&ex.seed)u0.push(Math.floor(Number(ex.seed)));
      const kinds=['4개 중 2개', '5개 중 3개', '5개 중 2개', '4개 중 3개', '6개 중 2개', '6개 중 3개'],first=['4개 중 2개', '5개 중 3개', '5개 중 2개', '4개 중 3개'];
      const k0=(same||[]).map(p=>p.c);if(ex&&ex.c)k0.push(ex.c);
      const sd=gedSpread(n,pool,u0),ks=gedSpread(n,kinds,k0,first);
      return sd.map((seed,i)=>({seed,c:ks[i]}));
    },
    // 기출 4종에 가중치를 두되, 연습용 확장 유형도 섞는다
    rand(opts){return{c:pick(['4개 중 2개','5개 중 3개','5개 중 2개','4개 중 3개','4개 중 2개','5개 중 3개','6개 중 2개','6개 중 3개']),seed:rnd(1,opts&&opts.legacy?40:opts&&opts.version&&opts.version<5?60:62),v:opts&&opts.version?opts.version:5,...(!opts||!opts.version||opts.version>=4?{drawSeed:rnd(1,2147483647)}:{})};},
    build(p){
      const[n,r]=p.c.match(/\d+/g).map(Number);let num=1,den=1;for(let i=0;i<r;i++){num*=(n-i);den*=(i+1);}const ans=num/den;
      if(p.v===2||p.v===3||p.v===4||p.v===5){const base=(p.v===5?GED_CHOICE_SCENES_V5:p.v===4?GED_CHOICE_SCENES_V4:p.v===3?GED_CHOICE_SCENES_V3:GED_CHOICE_SCENES)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1];const e=p.v>=4?gedCountShuffled(base,p.drawSeed):base;const ch=p.v>=4?gedCountStableChoices(()=>stepChoices(ans,2),p.drawSeed):stepChoices(ans,2);return {q:p.v>=3?`그림과 같이 ${(p.v===5?GED_COUNT_CONTEXTS_V5:GED_COUNT_CONTEXTS)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1][0]} ${e.name} ${nf(n)}${e.unit}${josa(e.unit,'이','가')} 있다. 그중에서 서로 다른 ${nf(r)}${e.unit}${josa(e.unit,'을','를')} ${(p.v===5?GED_COUNT_CONTEXTS_V5:GED_COUNT_CONTEXTS)[Math.max(1,Math.min(p.v===5?62:60,Math.floor(Number(p.seed)||1)))-1][2]} 경우의 수는?`:`그림과 같이 서로 다른 ${e.name} ${nf(n)}${e.unit}${josa(e.unit,'이','가')} 있다. 이 중에서 ${nf(r)}${e.unit}${josa(e.unit,'을','를')} 선택하는 경우의 수는?`,figure:gedCountFigure(e,n,r,false,null,!!p.studentGrid),choices:ch.list,ans:ch.ans,answerTex:nf(ans),sol:[`순서를 따지지 않으므로 조합입니다.`, tex('\\dfrac{'+Array.from({length:r},(_,i)=>nf(n-i)).join('\\times ')+'}{'+Array.from({length:r},(_,i)=>nf(r-i)).join('\\times ')+'}='+nf(ans))]};}
      const ctx=[{a:'스포츠 클럽 활동에서 운영하는 종목',u:'개',v:'선택하는'},{a:'서로 다른 과일',u:'개',v:'고르는'},{a:'학생',u:'명',v:'대표로 뽑는'},{a:'서로 다른 동아리',u:'개',v:'가입하는'},{a:'서로 다른 반찬',u:'가지',v:'고르는'}];
      const e=ctx[(p.seed-1)%ctx.length];const ch=stepChoices(ans,2);
      const q=`어느 학교의 ${e.a} ${nf(n)}${e.u}${josa(e.u,'이','가')} 있다. 이 중에서 서로 다른 ${nf(r)}${e.u}${josa(e.u,'을','를')} ${e.v} 경우의 수는?`;
      const fn=Array.from({length:r},(_,i)=>nf(n-i)).join('\\times '),fd=Array.from({length:r},(_,i)=>nf(r-i)).join('\\times ');
      const sol=[`순서를 따지지 않으므로 조합입니다. ${tex(`{}_{${nf(n)}}\\mathrm{C}_{${nf(r)}}`)}`,`${tex(`\\dfrac{${fn}}{${fd}}=\\dfrac{${nf(num)}}{${nf(den)}}=${nf(ans)}`)}`];
      return{q,choices:ch.list,ans:ch.ans,sol,answerTex:nf(ans)};
    }
  }
  ];
})();

/* 자주 쓰는 묶음(프리셋) */
var GED_PRESETS=[
  {k:'set-prop',icon:'🧩',lbl:'집합 · 명제',desc:'15~16번 실제 검정고시 유형만 모아 연습',ids:['u15','u16']},
  {k:'coord',icon:'★',lbl:'좌표 완전정복',desc:'좌표 기초 3 + 좌표평면 유형 (7·10·11·12·13·14·18번)',ids:['c1','c2','c3','u7','u10','u11','u12','u13','u14','u18a','u18b']},
  {k:'kpoint',icon:'⭕',lbl:'핵심 점 찍기',desc:'원점 O 와 무리함수 시작점 · 유리함수 점근선 교점 · 이차함수 최대·최소 점에 ○ (1쪽 개념 + 섞어 연습)',ids:['p1']},
  {k:'warm',icon:'🌱',lbl:'좌표 워밍업',desc:'좌표 읽기·사분면·직선 + 대칭이동·거리',ids:['c1','c2','c3','u14','u10']},
  {k:'geo',icon:'📐',lbl:'도형의 방정식',desc:'10번~14번 (영역 C)',ids:['u10','u11','u12','u13','u14']},
  {k:'func',icon:'🔗',lbl:'집합과 함수',desc:'15번~18번 — 집합 · 명제 · 합성함수 · 역함수 · 유리 · 무리함수',ids:['u15','u16','u17a','u17b','u18a','u18b']},
  {k:'all20',icon:'📘',lbl:'전 영역 1~20번',desc:'고졸 검정고시 20문항 유형 전부 (세분화 반영)',ids:['u1','u2','u3','u4','u5','u6','u7','u8a','u8b','u9','u10','u11','u12','u13','u14','u15','u16','u17a','u17b','u18a','u18b','u19','u20']},
  {k:'full',icon:'🌍',lbl:'전체 (기초 포함)',desc:'좌표 기초 3 + 20문항 전 유형',ids:['c1','c2','c3','u1','u2','u3','u4','u5','u6','u7','u8a','u8b','u9','u10','u11','u12','u13','u14','u15','u16','u17a','u17b','u18a','u18b','u19','u20']}
];
