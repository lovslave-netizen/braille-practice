// 영어(통일영어점자 UEB) 1~8단원. uebonline.org 구성과 2024 한국 점자 규정 [부록 1] 영어를 한국어 설명으로 정리했다.
(function (root) {
  const MB = root.MB;

  // ---- 1단원: 알파벳 a~j, 숫자, 대문자 기호표, 마침표 ----
  MB.addUnit("영어", "e01", "알파벳 a~j, 숫자, 대문자표", "UEB 1단계", {
    rules: [
      [1, "영어 알파벳 첫 10글자 a~j는 점자 칸의 윗부분 네 점(1, 2, 4, 5점)만 사용하여 적는다."],
      [1, "숫자는 수표 «#» 뒤에 1~9와 0을 a~j 점형으로 적는다."],
      [1, "첫 글자만 대문자일 때에는 그 앞에 대문자 기호표 «,»을 적고, 마침표는 «4»으로 적는다."],
    ],
    signs: [
      ["a", "a", "소문자 a", "a", "1점", 1],
      ["b", "b", "소문자 b", "b", "12점", 1],
      ["c", "c", "소문자 c", "c", "14점", 1],
      ["d", "d", "소문자 d", "d", "145점", 1],
      ["e", "e", "소문자 e", "e", "15점", 1],
      ["f", "f", "소문자 f", "f", "124점", 1],
      ["g", "g", "소문자 g", "g", "1245점", 1],
      ["h", "h", "소문자 h", "h", "125점", 1],
      ["i", "i", "소문자 i", "i", "24점", 1],
      ["j", "j", "소문자 j", "j", "245점", 1],
      ["대문자 기호표", "대문자표", "대문자 기호표", ",", "대문자 한 글자 앞에 적습니다.", 1],
      [".", ".", "마침표", "4", "256점", 1],
    ],
    examples: [
      ["abide", "abide", "a~j 글자를 차례로 적습니다.", 1],
      ["acid", "acid", "a~j 글자를 차례로 적습니다.", 1],
      ["bad", "bad", "b(12), a(1), d(145)", 1],
      ["beef", "beef", "b, e, e, f", 1],
      ["cab", "cab", "c(14), a(1), b(12)", 1],
      ["cafe", "cafe", "c, a, f, e", 1],
      ["decide", "decide", "d, e, c, i, d, e", 1],
      ["egg", "egg", "e, g, g", 1],
      ["fade", "fade", "f, a, d, e", 1],
      ["fig", "fig", "f, i, g", 1],
      ["hide", "hide", "h, i, d, e", 1],
      ["idea", "idea", "i, d, e, a", 1],
      ["jade", "jade", "j, a, d, e", 1],
      ["I hid a badge.", ",i`hid`a`badge4", "대문자 I 앞에 대문자 기호표(6점), 끝에 마침표(256점).", 1],
      ["Dad had 10 eggs.", ",dad`had`#aj`eggs4", "10은 수표 뒤에 a(1), j(0)로 적습니다.", 1],
      ["2024", "#bjbd", "수표 뒤에 2(b) 0(j) 2(b) 4(d)를 이어 적습니다.", 1],
    ],
    ai: [
      ["bed", "bed", "b, e, d", 1],
      ["face", "face", "f, a, c, e", 1],
      ["head", "head", "h, e, a, d", 1],
      ["I had a fig.", ",i`had`a`fig4", "대문자 기호표와 마침표를 잊지 마세요.", 1],
    ],
  });

  // ---- 2단원: 알파벳 k~t ----
  MB.addUnit("영어", "e02", "알파벳 k~t (3점 추가)", "UEB 2단계", {
    rules: [
      [2, "k~t 10글자는 a~j 점형에 각각 3점을 더하여 만든다."],
      [2, "예: a(1점)→k(13점), b(12점)→l(123점), e(15점)→o(135점), j(245점)→t(2345점)."],
    ],
    signs: [
      ["k", "k", "소문자 k", "k", "a + 3점 (13점)", 2],
      ["l", "l", "소문자 l", "l", "b + 3점 (123점)", 2],
      ["m", "m", "소문자 m", "m", "c + 3점 (134점)", 2],
      ["n", "n", "소문자 n", "n", "d + 3점 (1345점)", 2],
      ["o", "o", "소문자 o", "o", "e + 3점 (135점)", 2],
      ["p", "p", "소문자 p", "p", "f + 3점 (1234점)", 2],
      ["q", "q", "소문자 q", "q", "g + 3점 (12345점)", 2],
      ["r", "r", "소문자 r", "r", "h + 3점 (1235점)", 2],
      ["s", "s", "소문자 s", "s", "i + 3점 (234점)", 2],
      ["t", "t", "소문자 t", "t", "j + 3점 (2345점)", 2],
    ],
    examples: [
      ["book", "book", "b, o, o, k (비축약 1급)", 2],
      ["moon", "moon", "m, o, o, n", 2],
      ["star", "star", "s, t, a, r (비축약 1급)", 2],
      ["tea", "tea", "t, e, a", 2],
      ["desk", "desk", "d, e, s, k", 2],
      ["milk", "milk", "m, i, l, k", 2],
      ["open", "open", "o, p, e, n (비축약 1급)", 2],
      ["rain", "rain", "r, a, i, n (비축약 1급)", 2],
      ["tree", "tree", "t, r, e, e", 2],
      ["Kate likes red apples.", ",kate`likes`red`apples4", "1급 비축약 연습 문장입니다.", 2],
      ["Tom met a tall man.", ",tom`met`a`tall`man4", "첫 글자 대문자표와 마침표를 확인하세요.", 2],
    ],
    ai: [
      ["lamp", "lamp", "l, a, m, p", 2],
      ["note", "note", "n, o, t, e", 2],
      ["park", "park", "p, a, r, k (비축약 1급)", 2],
      ["Sam reads a book.", ",sam`reads`a`book4", "1급 비축약으로 철자 그대로 적습니다.", 2],
    ],
  });

  // ---- 3단원: 알파벳 u~z, 대문자 단어표·구절표 ----
  MB.addUnit("영어", "e03", "알파벳 u~z와 대문자표", "UEB 3단계", {
    rules: [
      [3, "u, v, x, y, z는 a, b, c, d, e 점형에 3점과 6점을 함께 더하여 만든다."],
      [3, "w는 예외로 j(245점)에 6점을 더한 «w»(2456점)로 적는다."],
      [3, "단어 전체 대문자는 대문자 단어표 «,,»을, 세 단어 이상 연속 대문자는 대문자 구절표 «,,,»과 대문자 종료표 «,'»을 적는다."],
    ],
    signs: [
      ["u", "u", "소문자 u", "u", "a + 36점 (136점)", 3],
      ["v", "v", "소문자 v", "v", "b + 36점 (1236점)", 3],
      ["w", "w", "소문자 w", "w", "j + 6점 (2456점, 예외)", 3],
      ["x", "x", "소문자 x", "x", "c + 36점 (1346점)", 3],
      ["y", "y", "소문자 y", "y", "d + 36점 (13456점)", 3],
      ["z", "z", "소문자 z", "z", "e + 36점 (1356점)", 3],
      ["대문자 단어표", "단어표", "대문자 단어표", ",,", "단어 전체 대문자 앞에 적습니다.", 3],
      ["대문자 구절표", "구절표", "대문자 구절표", ",,,", "세 단어 이상 연속 대문자 앞에 적습니다.", 3],
      ["대문자 종료표", "대문자 종료표", "대문자 종료표", ",'", "대문자 구절 끝에 적습니다.", 3],
    ],
    examples: [
      ["quiz", "quiz", "q, u, i, z", 3],
      ["wave", "wave", "w, a, v, e", 3],
      ["taxi", "taxi", "t, a, x, i", 3],
      ["zero", "zero", "z, e, r, o (비축약 1급)", 3],
      ["Seoul", ",seoul", "첫 글자만 대문자 기호표(6점).", 3],
      ["UEB", ",,ueb", "단어 전체 대문자이므로 대문자 단어표(6, 6점).", 3],
      ["Welcome to UEB", ",welcome`to`,,ueb", "첫 글자 대문자와 단어 전체 대문자를 구별합니다.", 3],
      ["DO NOT RUN", ",,,do`not`run,'", "세 단어 연속 대문자는 구절표와 종료표로 묶습니다(1급).", 3],
      ["I love my dog.", ",i`love`my`dog4", "1급 비축약 문장입니다.", 3],
    ],
    ai: [
      ["box", "box", "b, o, x", 3],
      ["zoo", "zoo", "z, o, o", 3],
      ["USA", ",,usa", "단어 전체 대문자표(,,) 사용.", 3],
      ["STOP AND LOOK", ",,,stop`and`look,'", "세 단어 대문자 구절표(,,, ~ ,') 사용(1급).", 3],
    ],
  });

  // ---- 4단원: UEB 문장 부호 ----
  MB.addUnit("영어", "e04", "UEB 문장 부호", "UEB 4단계 · 규정 부록", {
    rules: [
      [4, "UEB 쉼표는 «1»(2점), 쌍반점은 «2»(23점), 쌍점은 «3»(25점)으로 한글 점자와 다르므로 주의한다."],
      [4, "마침표 «4», 물음표 «8», 느낌표 «6», 아포스트로피 «'», 붙임표 «-», 줄표 «,-»으로 적는다."],
      [4, "소괄호는 «\"<» «\">», 대괄호는 «.<» «.>», 큰따옴표는 «8» «0», 작은따옴표는 «,8» «,0»으로 적는다."],
    ],
    signs: [
      [",", ",", "쉼표 (UEB)", "1", "2점 (한글 5점과 다름!)", 4],
      [";", ";", "쌍반점 (UEB)", "2", "23점", 4],
      [":", ":", "쌍점 (UEB)", "3", "25점", 4],
      ["?", "?", "물음표", "8", "236점", 4],
      ["!", "!", "느낌표", "6", "235점", 4],
      ["'", "'", "아포스트로피", "'", "3점", 4],
      ["“", "“", "여는 큰따옴표", "8", "236점", 4],
      ["”", "”", "닫는 큰따옴표", "0", "356점", 4],
      ["(", "(", "여는 소괄호 (UEB)", '"<', "5점, 126점", 4],
      [")", ")", "닫는 소괄호 (UEB)", '">', "5점, 345점", 4],
      ["[", "[", "여는 대괄호 (UEB)", ".<", "46점, 126점", 4],
      ["]", "]", "닫는 대괄호 (UEB)", ".>", "46점, 345점", 4],
      ["-", "-", "붙임표", "-", "36점", 4],
      ["―", "―", "줄표 (UEB)", ",-", "6점, 36점", 4],
      ["/", "/", "빗금", "_/", "456점, 34점", 4],
      ["_", "_", "아래선 (UEB)", ".-", "46점, 36점", 4],
    ],
    examples: [
      ["Hi, UEB 2024!", ",hi1`,,ueb`#bjbd6", "UEB 쉼표는 2점(1), 느낌표는 235점(6)입니다.", 4],
      ["Is it ready?", ",is`it`ready8", "물음표는 236점(8)입니다(1급).", 4],
      ["It's Tom's pen.", ",it's`,tom's`pen4", "아포스트로피는 3점(')입니다(1급).", 4],
      ["red, blue; green: ok", "red1`blue2`green3`ok", "쉼표(1), 쌍반점(2), 쌍점(3)을 구별하세요(1급).", 4],
      ["(see page 5)", '"<see`page`#e">', "UEB 소괄호는 5점+126점 / 5점+345점입니다(1급).", 4],
      ["“Hello!”", "8,hello60", "큰따옴표는 236점(8)과 356점(0)으로 묶습니다.", 4],
      ["well-known", "well-known", "붙임표는 36점(-)입니다(1급).", 4],
    ],
    ai: [
      ["Yes, I am!", ",yes1`,i`am6", "쉼표(2점)와 느낌표(235점).", 4],
      ["Time: 9:30", ",time3`#i3#cj", "쌍점(25점) 뒤에 숫자에는 수표를 다시 적습니다(1급).", 4],
      ["[note 1]", ".<note`#a.>", "UEB 대괄호는 46점+126점 / 46점+345점입니다.", 4],
    ],
  });

  // ---- 5단원: Grade 2 알파벳 단어 약자 23종 ----
  MB.addUnit("영어", "e05", "Grade 2 알파벳 단어 약자", "UEB 5단계", {
    rules: [
      [5, "독립된 단어 하나로 쓰일 때 a, i, o를 뺀 나머지 23개 알파벳 한 글자가 자주 쓰는 단어를 대표한다."],
      [5, "b=but, c=can, d=do, e=every, f=from, g=go, h=have, j=just, k=knowledge, l=like, m=more, n=not, p=people, q=quite, r=rather, s=so, t=that, u=us, v=very, w=will, x=it, y=you, z=as."],
      [5, "단독 단어일 때만 쓰며, 다른 글자가 붙어 단어 일부가 되면 알파벳 단어 약자로 쓰지 않는다."],
    ],
    signs: [
      ["but", "but", "but 약자", "b", "b 한 칸", 5],
      ["can", "can", "can 약자", "c", "c 한 칸", 5],
      ["do", "do", "do 약자", "d", "d 한 칸", 5],
      ["every", "every", "every 약자", "e", "e 한 칸", 5],
      ["from", "from", "from 약자", "f", "f 한 칸", 5],
      ["go", "go", "go 약자", "g", "g 한 칸", 5],
      ["have", "have", "have 약자", "h", "h 한 칸", 5],
      ["just", "just", "just 약자", "j", "j 한 칸", 5],
      ["knowledge", "knowledge", "knowledge 약자", "k", "k 한 칸", 5],
      ["like", "like", "like 약자", "l", "l 한 칸", 5],
      ["more", "more", "more 약자", "m", "m 한 칸", 5],
      ["not", "not", "not 약자", "n", "n 한 칸", 5],
      ["people", "people", "people 약자", "p", "p 한 칸", 5],
      ["quite", "quite", "quite 약자", "q", "q 한 칸", 5],
      ["rather", "rather", "rather 약자", "r", "r 한 칸", 5],
      ["so", "so", "so 약자", "s", "s 한 칸", 5],
      ["that", "that", "that 약자", "t", "t 한 칸", 5],
      ["us", "us", "us 약자", "u", "u 한 칸", 5],
      ["very", "very", "very 약자", "v", "v 한 칸", 5],
      ["will", "will", "will 약자", "w", "w 한 칸", 5],
      ["it", "it", "it 약자", "x", "x 한 칸", 5],
      ["you", "you", "you 약자", "y", "y 한 칸", 5],
      ["as", "as", "as 약자", "z", "z 한 칸", 5],
    ],
    examples: [
      ["you can go", "y`c`g", "y(you) c(can) g(go)", 5],
      ["You will like it.", ",y`w`l`x4", "대문자표가 붙어도 알파벳 단어 약자를 씁니다.", 5],
      ["Do not go from us.", ",d`n`g`f`u4", "d(do) n(not) g(go) f(from) u(us)", 5],
      ["People have very few.", ",p`h`v`few4", "p(people) h(have) v(very)", 5],
      ["I like that, but not so much.", ",i`l`t1`b`n`s`m*4", "문장 부호가 붙어도 독립 단어이므로 약자를 씁니다(much=m*).", 5],
      ["Can you do more?", ",c`y`d`m8", "c(can) y(you) d(do) m(more)", 5],
    ],
    ai: [
      ["You have it.", ",y`h`x4", "y(you) h(have) x(it)", 5],
      ["We will go as well.", ",we`w`g`z`well4", "w(will) g(go) z(as)", 5],
      ["It is quite nice.", ",x`is`q`nice4", "x(it) q(quite)", 5],
    ],
  });

  // ---- 6단원: Grade 2 강한 단어·묶음 약자 ----
  MB.addUnit("영어", "e06", "Grade 2 강한 단어·묶음 약자", "UEB 6단계", {
    rules: [
      [6, "강한 단어 약자 5종: and «&», for «=», of «(», the «!», with «)» — 단독 단어로도, 단어 속 묶음으로도 쓰인다."],
      [6, "강한 묶음 약자 12종: ch «*», gh «<», sh «%», th «?», wh «:», ed «$», er «]», ou «\\», ow «[», st «/», ar «>», ing «+»."],
      [6, "child «*», shall «%», this «?», which «:», out «\\», still «/» 는 단독 단어일 때 강한 단어 약자로도 쓰인다."],
    ],
    signs: [
      ["and", "and", "and 약자", "&", "12346점", 6],
      ["for", "for", "for 약자", "=", "123456점", 6],
      ["of", "of", "of 약자", "(", "12356점", 6],
      ["the", "the", "the 약자", "!", "2346점", 6],
      ["with", "with", "with 약자", ")", "23456점", 6],
      ["ch / child", "ch", "ch 묶음·child 약자", "*", "16점", 6],
      ["gh", "gh", "gh 묶음 약자", "<", "126점", 6],
      ["sh / shall", "sh", "sh 묶음·shall 약자", "%", "146점", 6],
      ["th / this", "th", "th 묶음·this 약자", "?", "1456점", 6],
      ["wh / which", "wh", "wh 묶음·which 약자", ":", "156점", 6],
      ["ed", "ed", "ed 묶음 약자", "$", "1246점", 6],
      ["er", "er", "er 묶음 약자", "]", "12456점", 6],
      ["ou / out", "ou", "ou 묶음·out 약자", "\\", "1256점", 6],
      ["ow", "ow", "ow 묶음 약자", "[", "246점", 6],
      ["st / still", "st", "st 묶음·still 약자", "/", "34점", 6],
      ["ar", "ar", "ar 묶음 약자", ">", "345점", 6],
      ["ing", "ing", "ing 묶음 약자", "+", "346점", 6],
    ],
    examples: [
      ["the book for you", "!`book`=`y", "!(the) book =(for) y(you)", 6],
      ["hand", "h&", "단어 안에서도 and(&) 약자를 씁니다.", 6],
      ["stand", "/&", "st(/) + and(&)", 6],
      ["thing", "?+", "th(?) + ing(+)", 6],
      ["show", "%[", "sh(%) + ow([)", 6],
      ["church", "*ur*", "ch(*)가 두 번 쓰입니다.", 6],
      ["what", ":at", "wh(:) + at", 6],
      ["start", "/>t", "st(/) + ar(>) + t", 6],
      ["other", "o!]", "o + the(!) + er(])", 6],
      ["going", "go+", "go + ing(+)", 6],
      ["This child is singing with us.", ",?`*`is`s9g+`)`u4", "단독 ?(this), *(child), )(with)와 묶음 9(in), +(ing).", 6],
    ],
    ai: [
      ["with the car", ")`!`c>", ")(with) !(the) c+(ar)", 6],
      ["for the king", "=`!`k+", "=(for), !(the), k+ing(+).", 6],
      ["red flower", "r$`fl[]", "ed($), ow([), er(]) 묶음 약자", 6],
      ["out of the house", "\\`(`!`h\\se", "단독 \\(out), ((of), !(the)와 묶음 \\(ou)", 6],
    ],
  });

  // ---- 7단원: Grade 2 하위 약자 ----
  MB.addUnit("영어", "e07", "Grade 2 하위 약자", "UEB 7단계", {
    rules: [
      [7, "하위 약자(Lower signs)는 1점과 4점을 쓰지 않고 아랫부분 점(2, 3, 5, 6점)만으로 이루어진 약자다."],
      [7, "en «5»(단독 enough), in «9», be «2», his «8», was «0», were «7» 은 단독 단어로도 쓰인다."],
      [7, "단어 첫머리 묶음: be «2», con «3», dis «4» / 단어 가운데 묶음: ea «1», bb «2», cc «3», ff «6», gg «7»."],
    ],
    signs: [
      ["en / enough", "en", "en 묶음·enough 약자", "5", "26점", 7],
      ["in", "in", "in 묶음 약자", "9", "35점", 7],
      ["be", "be", "be 단어·어두 약자", "2", "23점", 7],
      ["con", "con", "con 어두 약자", "3", "25점", 7],
      ["dis", "dis", "dis 어두 약자", "4", "256점", 7],
      ["ea", "ea", "ea 중어 약자", "1", "2점 (단어 가운데)", 7],
      ["his", "his", "his 단어 약자", "8", "236점 (단독)", 7],
      ["was", "was", "was 단어 약자", "0", "356점 (단독)", 7],
      ["were", "were", "were 단어 약자", "7", "2356점 (단독)", 7],
    ],
    examples: [
      ["open", "op5", "op + en(5)", 7],
      ["begin", "2g9", "어두 be(2) + g + in(9)", 7],
      ["content", "3t5t", "어두 con(3) + t + en(5) + t", 7],
      ["discover", "4cov]", "어두 dis(4) + cov + er(])", 7],
      ["read", "r1d", "단어 가운데 ea(1) 약자", 7],
      ["coffee", "co6ee", "단어 가운데 ff(6) 약자", 7],
      ["egg", "egg", "gg(7)는 단어 끝에서는 쓰지 않습니다.", 7],
      ["He was in his room.", ",he`0`9`8`room4", "0(was) 9(in) 8(his)", 7],
      ["They were enough.", ",!y`7`54", "!(the)+y, 7(were), 5(enough)", 7],
    ],
    ai: [
      ["ten", "t5", "t + en(5)", 7],
      ["win", "w9", "w + in(9)", 7],
      ["tea", "tea", "ea(1)는 단어 끝에서는 쓰지 않습니다.", 7],
      ["bean", "b1n", "단어 가운데 ea(1) 약자를 씁니다.", 7],
    ],
  });

  // ---- 8단원: Grade 2 어두 약자(5점)와 단축어(Shortforms) ----
  MB.addUnit("영어", "e08", "Grade 2 어두 약자와 단축어", "UEB 8단계", {
    rules: [
      [8, "5점 «\"»을 앞세운 어두 약자: day «\"d», ever «\"e», father «\"f», here «\"h», know «\"k», mother «\"m», name «\"n», one «\"o», part «\"p», right «\"r», some «\"s», time «\"t», under «\"u», work «\"w», young «\"y»."],
      [8, "단축어(Shortforms)는 자주 쓰는 긴 영어 단어를 자음 위주로 짧게 줄여 적는다(about=ab, good=gd, friend=fr, little=ll, said=sd, today=td 등)."],
    ],
    signs: [
      ["day", "day", "5점 day 약자", '"d', "5점 + d", 8],
      ["ever", "ever", "5점 ever 약자", '"e', "5점 + e", 8],
      ["here", "here", "5점 here 약자", '"h', "5점 + h", 8],
      ["know", "know", "5점 know 약자", '"k', "5점 + k", 8],
      ["mother", "mother", "5점 mother 약자", '"m', "5점 + m", 8],
      ["name", "name", "5점 name 약자", '"n', "5점 + n", 8],
      ["one", "one", "5점 one 약자", '"o', "5점 + o", 8],
      ["some", "some", "5점 some 약자", '"s', "5점 + s", 8],
      ["time", "time", "5점 time 약자", '"t', "5점 + t", 8],
      ["work", "work", "5점 work 약자", '"w', "5점 + w", 8],
      ["about", "about", "단축어 about", "ab", "a, b", 8],
      ["after", "after", "단축어 after", "af", "a, f", 8],
      ["again", "again", "단축어 again", "ag", "a, g", 8],
      ["because", "because", "단축어 because", "2c", "be(2) + c", 8],
      ["before", "before", "단축어 before", "2f", "be(2) + f", 8],
      ["friend", "friend", "단축어 friend", "fr", "f, r", 8],
      ["good", "good", "단축어 good", "gd", "g, d", 8],
      ["little", "little", "단축어 little", "ll", "l, l", 8],
      ["said", "said", "단축어 said", "sd", "s, d", 8],
      ["today", "today", "단축어 today", "td", "t, d", 8],
      ["would", "would", "단축어 would", "wd", "w, d", 8],
      ["your", "your", "단축어 your", "yr", "y, r", 8],
    ],
    examples: [
      ["Good day, my friend!", ",gd`\"d1`my`fr6", "gd(good), \"d(day), fr(friend)", 8],
      ["What is your name?", ",:at`is`yr`\"n8", ":at(what), yr(your), \"n(name)", 8],
      ["I know some good work.", ",i`\"k`\"s`gd`\"w4", "\"k(know), \"s(some), gd(good), \"w(work)", 8],
      ["She said she would come today.", ",%e`sd`%e`wd`come`td4", "sd(said), wd(would), td(today)", 8],
      ["Come here before time runs out.", ",come`\"h`2f`\"t`runs`\\4", "\"h(here), 2f(before), \"t(time), \\(out)", 8],
    ],
    ai: [
      ["my mother", "my`\"m", "\"m(mother)", 8],
      ["one little cat", "\"o`ll`cat", "\"o(one), ll(little)", 8],
      ["again and again", "ag`&`ag", "ag(again), &(and)", 8],
      ["after work today", "af`\"w`td", "af(after), \"w(work), td(today)", 8],
    ],
  });

  if (typeof module !== "undefined") module.exports = MB;
})(globalThis);
