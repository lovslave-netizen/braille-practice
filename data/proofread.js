// 2024 개정 한국 점자 규정 + 한글 맞춤법·표준어 교정 주관식 문제집 (36문항)
// 모든 점자는 tools/hangul.js 로 자동 점역·검증되었다.
(function (root) {
  const MB = (root.MB = root.MB || {});
  MB.koreanProofread = [
  {
    "id": "pf01",
    "wrongText": "이거 이렇게 하면 안돼는데, 어쩌다 그렇게 된 거야?",
    "wrongWord": "안돼는데",
    "rightWord": "안되는데",
    "rightText": "이거 이렇게 하면 안되는데, 어쩌다 그렇게 된 거야?",
    "wrongBraille": "o@s`o\"s0@n`je*`<3ivrczin\"`s,.si`@[\"s0@n`iy3`@s>8",
    "braille": "<3iyczin",
    "alt": [
      "o@s`o\"s0@n`je*`<3iyczin\"`s,.si`@[\"s0@n`iy3`@s>8"
    ],
    "hint": "'되다'의 어간 '되-' 뒤에 '-는데'가 붙으므로 '안되는데'가 맞습니다."
  },
  {
    "id": "pf02",
    "wrongText": "갑자기 열쇠를 잃어버렸으니 이제 어떻해.",
    "wrongWord": "어떻해",
    "rightWord": "어떡해",
    "rightText": "갑자기 열쇠를 잃어버렸으니 이제 어떡해.",
    "wrongBraille": "$b.@o`\\,y\"!`o10s^s\":/[co`o.n`s,is0jr4",
    "braille": "s,i?jr",
    "alt": [
      "$b.@o`\\,y\"!`o10s^s\":/[co`o.n`s,i?jr4"
    ],
    "hint": "'어떻게 해'가 줄어든 말은 '어떡해'로 적습니다."
  },
  {
    "id": "pf03",
    "wrongText": "내일이 몇 일인지 달력을 보고 알려 줘.",
    "wrongWord": "몇 일",
    "rightWord": "며칠",
    "rightText": "내일이 며칠인지 달력을 보고 알려 줘.",
    "wrongBraille": "cro1o`e:2`o1q.o`i1\":a!`^u@u`<1\":`.p4",
    "braille": "e:;o1",
    "alt": [
      "cro1o`e:;o1q.o`i1\":a!`^u@u`<1\":`.p4"
    ],
    "hint": "날짜를 물을 때는 언제나 소리 나는 대로 '며칠'로 적습니다."
  },
  {
    "id": "pf04",
    "wrongText": "아침에는 추웠는데 점심이 되니 금새 따뜻해졌다.",
    "wrongWord": "금새",
    "rightWord": "금세",
    "rightText": "아침에는 추웠는데 점심이 되니 금세 따뜻해졌다.",
    "wrongBraille": "<;o5ncz`;mp/czin`.s5,o5o`iyco`@[5,r`,i,i['jr.:/i4",
    "braille": "@[5,n",
    "alt": [
      "<;o5ncz`;mp/czin`.s5,o5o`iyco`@[5,n`,i,i['jr.:/i4"
    ],
    "hint": "'금시에'가 줄어든 말이므로 '금세'가 맞습니다."
  },
  {
    "id": "pf05",
    "wrongText": "말도 안 되는 변명을 들으니 정말 어의없다.",
    "wrongWord": "어의없다",
    "rightWord": "어이없다",
    "rightText": "말도 안 되는 변명을 들으니 정말 어이없다.",
    "wrongBraille": "e1iu`<3`iycz`^*e]!`i![co`.]e1`swsb'i4",
    "braille": "sosb'i",
    "alt": [
      "e1iu`<3`iycz`^*e]!`i![co`.]e1`sosb'i4"
    ],
    "hint": "기막히다는 뜻의 표준어는 '어이없다'입니다."
  },
  {
    "id": "pf06",
    "wrongText": "이번 행사에서 네가 맡은 역활이 아주 크다.",
    "wrongWord": "역활",
    "rightWord": "역할",
    "rightText": "이번 행사에서 네가 맡은 역할이 아주 크다.",
    "wrongBraille": "o^)`jr7ln,s`cn$`e8z`:ajv1o`<.m`f[i4",
    "braille": ":aj1",
    "alt": [
      "o^)`jr7ln,s`cn$`e8z`:aj1o`<.m`f[i4"
    ],
    "hint": "자기가 마땅히 해야 할 맡은 바 직책은 '역할'이 맞습니다."
  },
  {
    "id": "pf07",
    "wrongText": "오랜만에 만난 친구에게 꼭 건강하길 바래.",
    "wrongWord": "바래",
    "rightWord": "바라",
    "rightText": "오랜만에 만난 친구에게 꼭 건강하길 바라.",
    "wrongBraille": "u\"r3e3n`e3c3`;q@mn@n`,@x`@)$7j@o1`^\"r4",
    "braille": "^\"<",
    "alt": [
      "u\"r3e3n`e3c3`;q@mn@n`,@x`@)$7j@o1`^\"<4"
    ],
    "hint": "'바라다'의 활용형은 '바라', '바라고'입니다."
  },
  {
    "id": "pf08",
    "wrongText": "오늘은 웬지 좋은 일이 생길 것 같은 기분이 든다.",
    "wrongWord": "웬지",
    "rightWord": "왠지",
    "rightText": "오늘은 왠지 좋은 일이 생길 것 같은 기분이 든다.",
    "wrongBraille": "uc!z`pr3.o`.u0z`o1o`,r7@o1`_s`$8z`@o^go`izi4",
    "braille": "vr3.o",
    "alt": [
      "uc!z`vr3.o`.u0z`o1o`,r7@o1`_s`$8z`@o^go`izi4"
    ],
    "hint": "'왜인지'가 줄어든 말이므로 '왠지'로 적습니다."
  },
  {
    "id": "pf09",
    "wrongText": "그 사람은 학생으로써 지켜야 할 예의를 잘 안다.",
    "wrongWord": "학생으로써",
    "rightWord": "학생으로서",
    "rightText": "그 사람은 학생으로서 지켜야 할 예의를 잘 안다.",
    "wrongBraille": "@[`l\"<5z`ja,r7[\"u,,s`.of:>`j1`/w\"!`.1`<3i4",
    "braille": "ja,r7[\"u,s",
    "alt": [
      "@[`l\"<5z`ja,r7[\"u,s`.of:>`j1`/w\"!`.1`<3i4"
    ],
    "hint": "지위나 신분·자격을 나타낼 때는 '-(으)로서'를 씁니다."
  },
  {
    "id": "pf10",
    "wrongText": "노력으로서 얻은 결과라 더욱 값지게 느껴진다.",
    "wrongWord": "노력으로서",
    "rightWord": "노력으로써",
    "rightText": "노력으로써 얻은 결과라 더욱 값지게 느껴진다.",
    "wrongBraille": "cu\":a[\"u,s`s9z`@\\@v\"<`isma`$b'.o@n`c[,@:.qi4",
    "braille": "cu\":a[\"u,,s",
    "alt": [
      "cu\":a[\"u,,s`s9z`@\\@v\"<`isma`$b'.o@n`c[,@:.qi4"
    ],
    "hint": "수단이나 도구를 나타낼 때는 '-(으)로써'를 씁니다."
  },
  {
    "id": "pf11",
    "wrongText": "두 사람의 생각은 서로 틀리지만 모두 일리가 있다.",
    "wrongWord": "틀리지만",
    "rightWord": "다르지만",
    "rightText": "두 사람의 생각은 서로 다르지만 모두 일리가 있다.",
    "wrongBraille": "im`l\"<5w`,r7$az`,s\"u`h!\"o.oe3`euim`o1\"o$`o/i4",
    "braille": "i\"[.oe3",
    "alt": [
      "im`l\"<5w`,r7$az`,s\"u`i\"[.oe3`euim`o1\"o$`o/i4"
    ],
    "hint": "같지 않음을 뜻할 때는 '틀리다'가 아니라 '다르다'를 씁니다."
  },
  {
    "id": "pf12",
    "wrongText": "어려운 수학 문제를 단번에 맞추어서 기분이 좋다.",
    "wrongWord": "맞추어서",
    "rightWord": "맞혀서",
    "rightText": "어려운 수학 문제를 단번에 맞혀서 기분이 좋다.",
    "wrongBraille": "s\":g`,mja`eg.n\"!`i3^)n`ek;ms,s`@o^go`.u0i4",
    "braille": "ekj:,s",
    "alt": [
      "s\":g`,mja`eg.n\"!`i3^)n`ekj:,s`@o^go`.u0i4"
    ],
    "hint": "문제의 답을 옳게 대는 것은 '맞추다'가 아니라 '맞히다'입니다."
  },
  {
    "id": "pf13",
    "wrongText": "새로운 출발을 앞두고 마음이 설레임으로 가득하다.",
    "wrongWord": "설레임으로",
    "rightWord": "설렘으로",
    "rightText": "새로운 출발을 앞두고 마음이 설렘으로 가득하다.",
    "wrongBraille": ",r\"ug`;&^1!`<4im@u`e<[5o`,t\"no5[\"u`$i[aji4",
    "braille": ",t\"n5[\"u",
    "alt": [
      ",r\"ug`;&^1!`<4im@u`e<[5o`,t\"n5[\"u`$i[aji4"
    ],
    "hint": "'설레다'의 명사형은 '설레임'이 아니라 '설렘'입니다."
  },
  {
    "id": "pf14",
    "wrongText": "일찍히 출발한 덕분에 첫 기차를 놓치지 않았다.",
    "wrongWord": "일찍히",
    "rightWord": "일찍이",
    "rightText": "일찍이 출발한 덕분에 첫 기차를 놓치지 않았다.",
    "wrongBraille": "o1,.oajo`;&^1j3`i?^gn`;s'`@o;<\"!`cu0;o.o`<30</i4",
    "braille": "o1,.oao",
    "alt": [
      "o1,.oao`;&^1j3`i?^gn`;s'`@o;<\"!`cu0;o.o`<30</i4"
    ],
    "hint": "부사 '일찍'에 '-이'가 붙어 '일찍이'가 맞습니다."
  },
  {
    "id": "pf15",
    "wrongText": "그 문제를 밤새 곰곰히 생각해 보았지만 답이 안 나온다.",
    "wrongWord": "곰곰히",
    "rightWord": "곰곰이",
    "rightText": "그 문제를 밤새 곰곰이 생각해 보았지만 답이 안 나온다.",
    "wrongBraille": "@[`eg.n\"!`^5,r`@u5@u5jo`,r7$ajr`^u</.oe3`ibo`<3`c<(i4",
    "braille": "@u5@u5o",
    "alt": [
      "@[`eg.n\"!`^5,r`@u5@u5o`,r7$ajr`^u</.oe3`ibo`<3`c<(i4"
    ],
    "hint": "'-하다'가 붙지 않는 '곰곰' 뒤에는 '-이'가 붙어 '곰곰이'가 맞습니다."
  },
  {
    "id": "pf16",
    "wrongText": "식사를 마친 뒤에 식탁을 깨끗히 정리해 두었다.",
    "wrongWord": "깨끗히",
    "rightWord": "깨끗이",
    "rightText": "식사를 마친 뒤에 식탁을 깨끗이 정리해 두었다.",
    "wrongBraille": ",oal\"!`e;q`imrn`,oaha!`,@r,@['jo`.]\"ojr`ims/i4",
    "braille": ",@r,@['o",
    "alt": [
      ",oal\"!`e;q`imrn`,oaha!`,@r,@['o`.]\"ojr`ims/i4"
    ],
    "hint": "'ㅅ' 받침 뒤에서는 소리대로 '-이'를 적어 '깨끗이'가 맞습니다."
  },
  {
    "id": "pf17",
    "wrongText": "정말 오랫만에 고향 친구들을 한자리에서 만났다.",
    "wrongWord": "오랫만에",
    "rightWord": "오랜만에",
    "rightText": "정말 오랜만에 고향 친구들을 한자리에서 만났다.",
    "wrongBraille": ".]e1`u\"r'e3n`@uj>7`;q@mi!!`j3.\"on,s`e3c/i4",
    "braille": "u\"r3e3n",
    "alt": [
      ".]e1`u\"r3e3n`@uj>7`;q@mi!!`j3.\"on,s`e3c/i4"
    ],
    "hint": "'오래간만에'가 줄어든 말은 '오랜만에'입니다."
  },
  {
    "id": "pf18",
    "wrongText": "부장님께 보고서를 올리고 최종 결제를 받았다.",
    "wrongWord": "결제를",
    "rightWord": "결재를",
    "rightText": "부장님께 보고서를 올리고 최종 결재를 받았다.",
    "wrongBraille": "^m.7co5,@n`^u@u,s\"!`u1\"o@u`;y.=`@\\.n\"!`^9</i4",
    "braille": "@\\.r\"!",
    "alt": [
      "^m.7co5,@n`^u@u,s\"!`u1\"o@u`;y.=`@\\.r\"!`^9</i4"
    ],
    "hint": "안건을 검토하여 허가·승인하는 것은 '결재'입니다."
  },
  {
    "id": "pf19",
    "wrongText": "그는 손가락으로 멀리 있는 산봉우리를 가르켰다.",
    "wrongWord": "가르켰다",
    "rightWord": "가리켰다",
    "rightText": "그는 손가락으로 멀리 있는 산봉우리를 가리켰다.",
    "wrongBraille": "@[cz`,($\"<a[\"u`et\"o`o/cz`l3^=m\"o\"!`$\"[f:/i4",
    "braille": "$\"of:/i",
    "alt": [
      "@[cz`,($\"<a[\"u`et\"o`o/cz`l3^=m\"o\"!`$\"of:/i4"
    ],
    "hint": "방향이나 대상을 집어 보이는 것은 '가리키다'입니다."
  },
  {
    "id": "pf20",
    "wrongText": "저 언덕 넘어에 우리가 찾던 작은 서점이 있다.",
    "wrongWord": "넘어에",
    "rightWord": "너머에",
    "rightText": "저 언덕 너머에 우리가 찾던 작은 서점이 있다.",
    "wrongBraille": ".s`)i?`cs5sn`m\"o$`;<ki)`.az`,s.s5o`o/i4",
    "braille": "csesn",
    "alt": [
      ".s`)i?`csesn`m\"o$`;<ki)`.az`,s.s5o`o/i4"
    ],
    "hint": "높이나 경계를 지난 저쪽을 뜻하는 명사는 '너머'입니다."
  },
  {
    "id": "pf21",
    "wrongText": "퇴근길에 약국에 잠깐 들려서 약을 사 왔다.",
    "wrongWord": "들려서",
    "rightWord": "들러서",
    "rightText": "퇴근길에 약국에 잠깐 들러서 약을 사 왔다.",
    "wrongBraille": "hy@z@o1n`>a@man`.5,$3`i!\":,s`>a!`l`v/i4",
    "braille": "i!\"s,s",
    "alt": [
      "hy@z@o1n`>a@man`.5,$3`i!\"s,s`>a!`l`v/i4"
    ],
    "hint": "지나는 길에 잠깐 들어가 머무는 것은 '들르다(들러서)'입니다."
  },
  {
    "id": "pf22",
    "wrongText": "무사히 시험에 합격하는 것이 나의 가장 큰 바램이다.",
    "wrongWord": "바램이다",
    "rightWord": "바람이다",
    "rightText": "무사히 시험에 합격하는 것이 나의 가장 큰 바람이다.",
    "wrongBraille": "emljo`,ojs5n`jb@:ajcz`_so`c<w`$.7`fz`^\"r5oi4",
    "braille": "^\"<5oi",
    "alt": [
      "emljo`,ojs5n`jb@:ajcz`_so`c<w`$.7`fz`^\"<5oi4"
    ],
    "hint": "'바라다'의 명사형은 '바람'이 맞습니다."
  },
  {
    "id": "pf23",
    "wrongText": "제작년 겨울에는 유난히 눈이 많이 내렸다.",
    "wrongWord": "제작년",
    "rightWord": "재작년",
    "rightText": "재작년 겨울에는 유난히 눈이 많이 내렸다.",
    "wrongBraille": ".n.ac*`@:&ncz`%c3jo`cgo`e30o`cr\":/i4",
    "braille": ".r.ac*",
    "alt": [
      ".r.ac*`@:&ncz`%c3jo`cgo`e30o`cr\":/i4"
    ],
    "hint": "작년의 바로 전해는 '재작년(再昨年)'입니다."
  },
  {
    "id": "pf24",
    "wrongText": "뒤에서 자꾸 수근거리지 말고 앞에서 솔직하게 말해라.",
    "wrongWord": "수근거리지",
    "rightWord": "수군거리지",
    "rightText": "뒤에서 자꾸 수군거리지 말고 앞에서 솔직하게 말해라.",
    "wrongBraille": "imrn,s`.,@m`,m@z@s\"o.o`e1@u`<4n,s`,u1.oaj@n`e1jr\"<4",
    "braille": ",m@g@s\"o.o",
    "alt": [
      "imrn,s`.,@m`,m@g@s\"o.o`e1@u`<4n,s`,u1.oaj@n`e1jr\"<4"
    ],
    "hint": "남몰래 작은 소리로 자꾸 이야기하는 것은 '수군거리다'입니다."
  },
  {
    "id": "pf25",
    "wrongText": "어쨋든 약속한 시간까지는 반드시 도착해야 한다.",
    "wrongWord": "어쨋든",
    "rightWord": "어쨌든",
    "rightText": "어쨌든 약속한 시간까지는 반드시 도착해야 한다.",
    "wrongBraille": "s,.r'iz`>a,xj3`,o$3,$.ocz`^3i[,o`iu;<ajr>`j3i4",
    "braille": "s,.r/iz",
    "alt": [
      "s,.r/iz`>a,xj3`,o$3,$.ocz`^3i[,o`iu;<ajr>`j3i4"
    ],
    "hint": "'어찌하였든'이 줄어든 말이므로 '어쨌든'으로 적습니다."
  },
  {
    "id": "pf26",
    "wrongText": "잠시 뒤에 내가 다시 전화할께, 조금만 기다려.",
    "wrongWord": "전화할께",
    "rightWord": "전화할게",
    "rightText": "잠시 뒤에 내가 다시 전화할게, 조금만 기다려.",
    "wrongBraille": ".5,o`imrn`cr$`i,o`.)jvj1,@n\"`.u@[5e3`@oi\":4",
    "braille": ".)jvj1@n",
    "alt": [
      ".5,o`imrn`cr$`i,o`.)jvj1@n\"`.u@[5e3`@oi\":4"
    ],
    "hint": "어미 '-(으)ㄹ게'는 된소리로 발음되어도 예사소리 '게'로 적습니다."
  },
  {
    "id": "pf27",
    "wrongText": "내일 아침 일찍 도서관에 갈려고 가방을 챙겼다.",
    "wrongWord": "갈려고",
    "rightWord": "가려고",
    "rightText": "내일 아침 일찍 도서관에 가려고 가방을 챙겼다.",
    "wrongBraille": "cro1`<;o5`o1,.oa`iu,s@v3n`$1\":@u`$^7!`;r7@:/i4",
    "braille": "$\":@u",
    "alt": [
      "cro1`<;o5`o1,.oa`iu,s@v3n`$\":@u`$^7!`;r7@:/i4"
    ],
    "hint": "의도를 나타내는 연결 어미는 '-(으)려고'가 맞습니다."
  },
  {
    "id": "pf28",
    "wrongText": "왠만하면 오늘은 무리하지 말고 일찍 쉬는 게 좋겠다.",
    "wrongWord": "왠만하면",
    "rightWord": "웬만하면",
    "rightText": "웬만하면 오늘은 무리하지 말고 일찍 쉬는 게 좋겠다.",
    "wrongBraille": "vr3e3je*`uc!z`em\"oj.o`e1@u`o1,.oa`,mrcz`@n`.u0@n/i4",
    "braille": "pr3e3je*",
    "alt": [
      "pr3e3je*`uc!z`em\"oj.o`e1@u`o1,.oa`,mrcz`@n`.u0@n/i4"
    ],
    "hint": "정도나 형편이 표준에 가깝다는 뜻은 '웬만하다'입니다."
  },
  {
    "id": "pf29",
    "wrongText": "오래된 우체국에서 고향으로 소포를 붙였다.",
    "wrongWord": "붙였다",
    "rightWord": "부쳤다",
    "rightText": "오래된 우체국에서 고향으로 소포를 부쳤다.",
    "wrongBraille": "u\"riy3`m;n@man,s`@uj>7[\"u`,udu\"!`^m8:/i4",
    "braille": "^m;:/i",
    "alt": [
      "u\"riy3`m;n@man,s`@uj>7[\"u`,udu\"!`^m;:/i4"
    ],
    "hint": "편지나 물건을 보내는 것은 '부치다'입니다."
  },
  {
    "id": "pf30",
    "wrongText": "아니오, 저는 아직 그 책을 읽어 보지 못했습니다.",
    "wrongWord": "아니오",
    "rightWord": "아니요",
    "rightText": "아니요, 저는 아직 그 책을 읽어 보지 못했습니다.",
    "wrongBraille": "<cou\"`.scz`<.oa`@[`;ra!`o1as`^u.o`eu'jr/,[bcoi4",
    "braille": "<co+",
    "alt": [
      "<co+\"`.scz`<.oa`@[`;ra!`o1as`^u.o`eu'jr/,[bcoi4"
    ],
    "hint": "대답할 때 쓰는 감탄사는 '아니요'가 맞습니다."
  },
  {
    "id": "pf31",
    "wrongText": "아무리 바빠도 식사는 거르지 말아야 되.",
    "wrongWord": "되",
    "rightWord": "돼",
    "rightText": "아무리 바빠도 식사는 거르지 말아야 돼.",
    "wrongBraille": "<em\"o`^,^iu`,oalcz`@s\"[.o`e1<>`iy4",
    "braille": "ivr",
    "alt": [
      "<em\"o`^,^iu`,oalcz`@s\"[.o`e1<>`ivr4"
    ],
    "hint": "'되어'가 줄어든 말이므로 문장 끝에서는 '돼'로 적습니다."
  },
  {
    "id": "pf32",
    "wrongText": "요즘 너무 피곤해서 눈이 자꾸 감기고 힘이 않 난다.",
    "wrongWord": "않",
    "rightWord": "안",
    "rightText": "요즘 너무 피곤해서 눈이 자꾸 감기고 힘이 안 난다.",
    "wrongBraille": "+.[5`csem`do@(jr,s`cgo`.,@m`$5@o@u`jo5o`<30`c3i4",
    "braille": "<3",
    "alt": [
      "+.[5`csem`do@(jr,s`cgo`.,@m`$5@o@u`jo5o`<3`c3i4"
    ],
    "hint": "'아니'가 줄어든 부사는 '안'으로 적습니다."
  },
  {
    "id": "pf33",
    "wrongText": "그 일은 생각보다 쉽지 않아서 한참을 해맸다.",
    "wrongWord": "해맸다",
    "rightWord": "헤맸다",
    "rightText": "그 일은 생각보다 쉽지 않아서 한참을 헤맸다.",
    "wrongBraille": "@[`o1z`,r7$a^ui`,mrb.o`<30<,s`j3;<5!`jrer/i4",
    "braille": "jner/i",
    "alt": [
      "@[`o1z`,r7$a^ui`,mrb.o`<30<,s`j3;<5!`jner/i4"
    ],
    "hint": "갈피를 못 잡고 이리저리 돌아다니는 것은 '헤매다'입니다."
  },
  {
    "id": "pf34",
    "wrongText": "비가 그치자 하늘에 무지개가 선명하게 들어났다.",
    "wrongWord": "들어났다",
    "rightWord": "드러났다",
    "rightText": "비가 그치자 하늘에 무지개가 선명하게 드러났다.",
    "wrongBraille": "^o$`@[;o.`jc!n`em.o@r$`,)e]j@n`i!sc/i4",
    "braille": "i[\"sc/i",
    "alt": [
      "^o$`@[;o.`jc!n`em.o@r$`,)e]j@n`i[\"sc/i4"
    ],
    "hint": "감추어져 있던 것이 나타나 보일 때는 '드러나다'입니다."
  },
  {
    "id": "pf35",
    "wrongText": "그 식당은 음식 값이 생각보다 매우 문안하다.",
    "wrongWord": "문안하다",
    "rightWord": "무난하다",
    "rightText": "그 식당은 음식 값이 생각보다 매우 무난하다.",
    "wrongBraille": "@[`,oai7z`[5,oa`$b'o`,r7$a^ui`erm`eg<3ji4",
    "braille": "emc3ji",
    "alt": [
      "@[`,oai7z`[5,oa`$b'o`,r7$a^ui`erm`emc3ji4"
    ],
    "hint": "별다른 어려움이나 흠이 없다는 뜻은 '무난하다'입니다."
  },
  {
    "id": "pf36",
    "wrongText": "오랜만에 모인 가족들과 즐거운 시간을 보냈읍니다.",
    "wrongWord": "보냈읍니다",
    "rightWord": "보냈습니다",
    "rightText": "오랜만에 모인 가족들과 즐거운 시간을 보냈습니다.",
    "wrongBraille": "u\"r3e3n`euq`$.xi!@v`.!@sg`,o$3!`^ucr/[bcoi4",
    "braille": "^ucr/,[bcoi",
    "alt": [
      "u\"r3e3n`euq`$.xi!@v`.!@sg`,o$3!`^ucr/,[bcoi4"
    ],
    "hint": "격식체 종결 어미는 '-습니다'로 적습니다."
  }
];
  if (typeof module !== "undefined") module.exports = MB.koreanProofread;
})(globalThis);
