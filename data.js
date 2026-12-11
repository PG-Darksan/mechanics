/* ==========================================================================
   力学アトラス (Mechanics Atlas) — Structured Physics Curriculum Data
   - ニュートン力学モデル解説 (Ch.2)
   - 剛体の慣性モーメント一覧 (Ch.8)
   - 厳選4択演習クイズ 24問 (高校基礎〜大学上級)
   - 力学用語・公式辞典 40語
   - グローバル検索インデックス
   ========================================================================== */

window.MECH_DATA = (function () {
  "use strict";

  const NEWTON_MODELS = [
    {
      id: "drag",
      label: "空気抵抗のある落下",
      level: "大学1年",
      title: "粘性抵抗（線形）と慣性抵抗（二次）の微分方程式",
      summary:
        "高校では無視する空気抵抗を入れると、加速度が速度の関数になり微分方程式が必要になる。低速・微小粒子ではストークス則（線形抵抗 $-bv$）、高速・日常物体ではニュートン抵抗（二次抵抗 $-cv^2$）が支配的",
      formulaLabel: "線形抵抗モデル（鉛直下向き正）",
      formula:
        "$$m\\frac{dv}{dt} = mg - bv \\;\\Longrightarrow\\; v(t) = v_{\\infty}\\left(1 - e^{-t/\\tau}\\right), \\quad v_{\\infty} = \\frac{mg}{b}, \\; \\tau = \\frac{m}{b}$$",
      secondaryLabel: "二次抵抗モデル（高速落下・スカイダイバー等）",
      secondaryFormula:
        "$$m\\frac{dv}{dt} = mg - cv^2 \\;\\Longrightarrow\\; v(t) = v_{\\infty}\\tanh\\!\\left(\\frac{gt}{v_{\\infty}}\\right), \\quad v_{\\infty} = \\sqrt{\\frac{mg}{c}}$$",
      points: [
        "線形抵抗では時定数 $\\tau = m/b$ で終端速度 $v_{\\infty}$ に指数関数的に漸近する（$t=\\tau$ で約63.2%に到達）。",
        "二次抵抗の終端速度は $v_{\\infty} \\propto \\sqrt{m}$ となり、重い雨粒ほど速く落ちる。",
        "斜方投射に空気抵抗を加えると、最高到達点より下降側が急になり、水平到達距離を最大化する発射角は $45^\\circ$ より小さくなる。"
      ]
    },
    {
      id: "rocket",
      label: "ロケット方程式",
      level: "大学1〜2年",
      title: "質量が時間変化する系 — ツィオルコフスキーの公式",
      summary:
        "燃料を噴射するロケットは質量 $m(t)$ が減少する開放系。$F=ma$ をそのまま適用すると誤りやすく、運動量の収支 $\\Delta \\vec{p} = \\vec{F}_{\\text{ext}}\\Delta t$ から導出するのが大学力学の基本",
      formulaLabel: "無重力・無外力空間でのロケット運動方程式",
      formula:
        "$$m\\frac{dv}{dt} = -u_{\\text{ex}}\\frac{dm}{dt} \\;\\Longrightarrow\\; \\Delta v = u_{\\text{ex}}\\ln\\!\\left(\\frac{m_0}{m}\\right)$$",
      secondaryLabel: "一様重力下（鉛直打ち上げ）",
      secondaryFormula:
        "$$v(t) = v_0 + u_{\\text{ex}}\\ln\\!\\left(\\frac{m_0}{m(t)}\\right) - gt$$",
      points: [
        "$u_{\\text{ex}} > 0$ はロケットから見た燃料の相対噴射速度、$-\\dot{m} > 0$ は単位時間あたりの燃料消費率。",
        "推力 $F_{\\text{thrust}} = -u_{\\text{ex}}\\dot{m}$ が重力 $mg$ を上回らなければ離陸できない。",
        "対数関数 $\\ln(m_0/m)$ のため、増速量 $\\Delta v$ を線形に増やすには質量比 $m_0/m$ を指数関数的に増やす必要があり、多段式ロケットが不可欠となる。"
      ]
    },
    {
      id: "friction",
      label: "摩擦力と束縛運動",
      level: "高校〜大学1年",
      title: "静止摩擦の不等式条件と動摩擦によるエネルギー散逸",
      summary:
        "垂直抗力や静止摩擦力は「運動を束縛するために必要なだけ生じる力」で、大きさは運動方程式と幾何学的束縛条件から後から決まる",
      formulaLabel: "クーロン摩擦モデル（斜面角 $\\theta$）",
      formula:
        "$$f_{\\text{static}} \\le \\mu_s N \\quad (\\tan\\theta_c = \\mu_s), \\qquad f_{\\text{kinetic}} = \\mu_k N = \\mu_k mg\\cos\\theta$$",
      secondaryLabel: "斜面を滑り降りる加速度と仕事",
      secondaryFormula:
        "$$a = g(\\sin\\theta - \\mu_k \\cos\\theta), \\qquad \\Delta E = -\\mu_k mg L\\cos\\theta < 0$$",
      points: [
        "静止摩擦力 $f_s$ は常に $\\mu_s N$ ではなく、滑り出す直前（臨界角 $\\theta_c = \\arctan\\mu_s$）に最大値 $\\mu_s N$ をとる。",
        "一般に $\\mu_s > \\mu_k$ のため、動き出した瞬間に摩擦力が下がりスティックスリップ現象が起きる。",
        "曲面上の束縛運動では法線方向の運動方程式 $m v^2/\\rho = N - mg\\cos\\theta$ から離脱条件 $N=0$ を決定する。"
      ]
    },
    {
      id: "lorentz",
      label: "速度依存力（磁場中）",
      level: "大学1〜2年",
      title: "仕事をしない力 — ローレンツ力によるサイクロトロン運動",
      summary:
        "磁場 $\\vec{B}$ 中の荷電粒子に働く力 $\\vec{F}=q\\vec{v}\\times\\vec{B}$ は常に速度 $\\vec{v}$ に直交するため仕事をせず、粒子の速さを保ったまま円運動・らせん運動を生む",
      formulaLabel: "磁場中の運動方程式と仕事率",
      formula:
        "$$m\\frac{d\\vec{v}}{dt} = q\\vec{v}\\times\\vec{B}, \\qquad \\frac{dK}{dt} = \\vec{v}\\cdot(q\\vec{v}\\times\\vec{B}) = 0$$",
      secondaryLabel: "サイクロトロン角振動数とラーモア半径",
      secondaryFormula:
        "$$\\omega_c = \\frac{|q|B}{m}, \\qquad r_L = \\frac{m v_{\\perp}}{|q|B}$$",
      points: [
        "角振動数 $\\omega_c$ は粒子の速さ $v_\\perp$ に依存しない（サイクロトロン加速器の動作原理）。",
        "磁場に平行な速度成分 $v_\\parallel$ は等速のままなので、一般の軌道は半径 $r_L$ のらせん（ヘリカル軌道）になる。",
        "コリオリ力 $-2m(\\vec{\\omega}\\times\\vec{v}')$ と数学的に全く同じ外積構造をもつ。"
      ]
    }
  ];

  const INERTIA_TABLE = [
    {
      shape: "細い一様な棒（重心を通る垂直軸）",
      axis: "中央に垂直",
      formula: "$\\dfrac{1}{12}ML^2$",
      factor: "—",
      note: "平行軸の定理で端点へ移すと $\\frac{1}{12}ML^2 + M(L/2)^2 = \\frac{1}{3}ML^2$"
    },
    {
      shape: "細い円環・薄肉円筒（中心軸）",
      axis: "対称軸",
      formula: "$MR^2$",
      factor: "$c = 1.00$",
      note: "全質量が半径 $R$ に集中するため回転しにくく、斜面転がり競争で最下位"
    },
    {
      shape: "一様な中実円板・円柱（中心軸）",
      axis: "対称軸",
      formula: "$\\dfrac{1}{2}MR^2$",
      factor: "$c = 0.50$",
      note: "直径を通る軸まわりは垂直軸の定理より $\\frac{1}{4}MR^2$"
    },
    {
      shape: "薄い中空球殻（直径軸）",
      axis: "中心を通る任意軸",
      formula: "$\\dfrac{2}{3}MR^2$",
      factor: "$c \\approx 0.67$",
      note: "卓球ボールや中空金属球のモデル"
    },
    {
      shape: "一様な中実球（直径軸）",
      axis: "中心を通る任意軸",
      formula: "$\\dfrac{2}{5}MR^2$",
      factor: "$c = 0.40$",
      note: "質量が中心寄りに分布するため $c$ が最小。斜面転がり競争で最速！"
    },
    {
      shape: "一様な直方体（辺 $a,b,c$・重心軸）",
      axis: "辺 $c$ に平行な重心軸",
      formula: "$\\dfrac{1}{12}M(a^2+b^2)$",
      factor: "—",
      note: "3辺が異なる直方体では3つの主慣性モーメントが異なり中間軸が不安定になる"
    }
  ];

  const QUIZ_QUESTIONS = [
    // 1. 運動学・ニュートン (4問)
    {
      id: 1,
      cat: "運動学・ニュートン",
      difficulty: "大学標準",
      question: "平面極座標 $(r, \\theta)$ で表した質点の加速度 $\\vec{a}$ の $\\hat{e}_\\theta$（方位角）成分として正しいものはどれか？",
      options: [
        "$r\\ddot{\\theta}$",
        "$r\\ddot{\\theta} + 2\\dot{r}\\dot{\\theta}$",
        "$\\ddot{r} - r\\dot{\\theta}^2$",
        "$r\\ddot{\\theta} - \\dot{r}\\dot{\\theta}$"
      ],
      answer: 1,
      explanation:
        "速度 $\\vec{v} = \\dot{r}\\hat{e}_r + r\\dot{\\theta}\\hat{e}_\\theta$ を時間微分し、基底ベクトルの微分公式 $\\dot{\\hat{e}}_r = \\dot{\\theta}\\hat{e}_\\theta,\\; \\dot{\\hat{e}}_\\theta = -\\dot{\\theta}\\hat{e}_r$ を使うと $\\vec{a} = (\\ddot{r} - r\\dot{\\theta}^2)\\hat{e}_r + (r\\ddot{\\theta} + 2\\dot{r}\\dot{\\theta})\\hat{e}_\\theta$。係数 2 のついた $2\\dot{r}\\dot{\\theta}$ がコリオリ加速度項で、$\\frac{1}{r}\\frac{d}{dt}(r^2\\dot{\\theta})$ とも書ける"
    },
    {
      id: 2,
      cat: "運動学・ニュートン",
      difficulty: "基礎〜大学1年",
      question: "質量 $m$ の物体が速度に比例する抵抗力 $-bv$ を受けながら重力加速度 $g$ で鉛直落下するとき、終端速度 $v_\\infty$ はいくらか？",
      options: [
        "$\\dfrac{mg}{b}$",
        "$\\sqrt{\\dfrac{mg}{b}}$",
        "$\\dfrac{b}{mg}$",
        "$\\dfrac{mg}{2b}$"
      ],
      answer: 0,
      explanation:
        "運動方程式は $m\\frac{dv}{dt} = mg - bv$。終端速度では加速度 $\\frac{dv}{dt} = 0$ なので $mg - bv_\\infty = 0 \\Rightarrow v_\\infty = \\frac{mg}{b}$。抵抗力が速度の2乗に比例する $-cv^2$ の場合は $\\sqrt{mg/c}$"
    },
    {
      id: 3,
      cat: "運動学・ニュートン",
      difficulty: "大学標準",
      question: "曲率半径 $\\rho$ の曲線軌道を速さ $v(t)$ で運動する質点の加速度ベクトル $\\vec{a}$ の大きさはどれか？",
      options: [
        "$\\dot{v} + \\dfrac{v^2}{\\rho}$",
        "$\\sqrt{\\dot{v}^2 + \\left(\\dfrac{v^2}{\\rho}\\right)^2}$",
        "$\\dfrac{v^2}{\\rho}$",
        "$\\sqrt{\\dot{v}^2 + \\left(\\dfrac{v}{\\rho}\\right)^2}$"
      ],
      answer: 1,
      explanation:
        "接線単位ベクトル $\\hat{t}$ と主法線単位ベクトル $\\hat{n}$ は互いに直交し、$\\vec{a} = \\dot{v}\\hat{t} + \\frac{v^2}{\\rho}\\hat{n}$ と分解される（フレネ＝セレの公式）。直交成分の合成なので大きさは $\\sqrt{\\dot{v}^2 + (v^2/\\rho)^2}$"
    },
    {
      id: 4,
      cat: "運動学・ニュートン",
      difficulty: "大学標準",
      question: "無重力空間で初期質量 $m_0$ のロケットが、相対噴射速度 $u_{\\text{ex}}$ で燃料を噴射し質量が $m_0/e$（$e$ は自然対数の底）になったとき、得られる増速量 $\\Delta v$ は？",
      options: [
        "$\\dfrac{u_{\\text{ex}}}{e}$",
        "$u_{\\text{ex}}$",
        "$e\\, u_{\\text{ex}}$",
        "$2 u_{\\text{ex}}$"
      ],
      answer: 1,
      explanation:
        "ツィオルコフスキーのロケット方程式 $\\Delta v = u_{\\text{ex}}\\ln(m_0/m)$ に $m = m_0/e$ を代入すると $\\ln(e) = 1$ なので $\\Delta v = u_{\\text{ex}}$。全質量の約63%を燃料として噴射して初めて噴射速度と同じ速さに到達する"
    },

    // 2. エネルギー・衝突 (5問)
    {
      id: 5,
      cat: "エネルギー・衝突",
      difficulty: "大学標準",
      question: "単連結な3次元空間において、位置の関数である力場 $\\vec{F}(\\vec{r})$ が「保存力」であるための必要十分条件として正しいものはどれか？",
      options: [
        "$\\nabla \\cdot \\vec{F} = 0$",
        "$\\nabla \\times \\vec{F} = \\vec{0}$",
        "$\\nabla^2 \\vec{F} = \\vec{0}$",
        "$\\vec{r} \\cdot \\vec{F} = 0$"
      ],
      answer: 1,
      explanation:
        "保存力はポテンシャル $U$ を用いて $\\vec{F} = -\\nabla U$ と書ける。恒等式 $\\nabla \\times (\\nabla U) \\equiv \\vec{0}$ とストークスの定理より、単連結領域では $\\nabla \\times \\vec{F} = \\vec{0}$（回転がゼロ）が保存力の必要十分条件"
    },
    {
      id: 6,
      cat: "エネルギー・衝突",
      difficulty: "基礎〜大学1年",
      question: "1次元ポテンシャル $U(x) = a x^4 - b x^2$（$a, b > 0$）において、質点が安定平衡となる位置 $x$ はどれか？",
      options: [
        "$x = 0$ のみ",
        "$x = \\pm\\sqrt{\\dfrac{b}{2a}}$",
        "$x = \\pm\\sqrt{\\dfrac{b}{a}}$",
        "安定平衡点は存在しない"
      ],
      answer: 1,
      explanation:
        "平衡条件 $U'(x) = 4ax^3 - 2bx = 2x(2ax^2 - b) = 0$ より $x = 0, \\pm\\sqrt{b/(2a)}$。2階微分は $U''(x) = 12ax^2 - 2b$。$x=0$ では $U''(0) = -2b < 0$（不安定）、$x = \\pm\\sqrt{b/(2a)}$ では $U'' = 4b > 0$（極小＝安定平衡）"
    },
    {
      id: 7,
      cat: "エネルギー・衝突",
      difficulty: "基礎〜大学1年",
      question: "静止している質量 $m$ の球に、同じ質量 $m$ の球が斜めに2次元完全弾性衝突（非正面衝突）したとき、衝突後の2球の速度ベクトルのなす角はいくらになるか？",
      options: [
        "$45^\\circ$",
        "$60^\\circ$",
        "$90^\\circ$",
        "衝突係数によって任意に変わる"
      ],
      answer: 2,
      explanation:
        "運動量保存より $\\vec{v}_0 = \\vec{v}_1 + \\vec{v}_2$。両辺の2乗をとると $v_0^2 = v_1^2 + v_2^2 + 2\\vec{v}_1\\cdot\\vec{v}_2$。完全弾性衝突のエネルギー保存より $v_0^2 = v_1^2 + v_2^2$。したがって $\\vec{v}_1\\cdot\\vec{v}_2 = 0$、つまり必ず $90^\\circ$ で直交する（ビリヤードの基本原理）"
    },
    {
      id: 8,
      cat: "エネルギー・衝突",
      difficulty: "大学標準",
      question: "質量 $m_1, m_2$ の2体問題を重心運動と相対運動に分離したとき、相対運動の運動方程式に現れる「換算質量 $\\mu$」はどれか？",
      options: [
        "$\\dfrac{m_1 + m_2}{2}$",
        "$\\sqrt{m_1 m_2}$",
        "$\\dfrac{m_1 m_2}{m_1 + m_2}$",
        "$\\dfrac{m_1^2 + m_2^2}{m_1 + m_2}$"
      ],
      answer: 2,
      explanation:
        "相対座標 $\\vec{r} = \\vec{r}_1 - \\vec{r}_2$ について $\\ddot{\\vec{r}} = \\frac{\\vec{F}_{12}}{m_1} - \\frac{-\\vec{F}_{12}}{m_2} = \\left(\\frac{1}{m_1} + \\frac{1}{m_2}\\right)\\vec{F}_{12}$ となるため、$\\frac{1}{\\mu} = \\frac{1}{m_1} + \\frac{1}{m_2}$、すなわち $\\mu = \\frac{m_1 m_2}{m_1 + m_2}$"
    },
    {
      id: 9,
      cat: "エネルギー・衝突",
      difficulty: "大学標準",
      question: "質点系の全運動エネルギーに関する「ケーニッヒの定理」の内容として正しいものはどれか？",
      options: [
        "全運動エネルギーは、重心に全質量が集まった運動エネルギーだけで表せる",
        "全運動エネルギーは、「重心の並進運動エネルギー」と「重心系から見た相対運動エネルギーの和」の合計に等しい",
        "内力が仕事をしない限り、各質点の運動エネルギーは個別に保存される",
        "全運動エネルギーは必ずポテンシャルエネルギーの2倍に等しい"
      ],
      answer: 1,
      explanation:
        "$\\vec{v}_i = \\vec{V}_G + \\vec{v}_i'$ を $K = \\sum \\frac{1}{2}m_i v_i^2$ に代入すると、交差項 $\\vec{V}_G\\cdot\\sum m_i \\vec{v}_i'$ は重心の定義よりゼロになり、$K = \\frac{1}{2}M V_G^2 + \\sum \\frac{1}{2}m_i v_i'^2$ と分離される"
    },

    // 3. 振動・共鳴 (4問)
    {
      id: 10,
      cat: "振動・共鳴",
      difficulty: "大学標準",
      question: "減衰振動 $\\ddot{x} + 2\\gamma\\dot{x} + \\omega_0^2 x = 0$ において、振動せずに最も速く平衡点へ収束する「臨界減衰（Critical Damping）」の条件は？",
      options: [
        "$\\gamma = 0$",
        "$\\gamma = \\omega_0$",
        "$\\gamma = 2\\omega_0$",
        "$\\gamma = \\omega_0 / 2$"
      ],
      answer: 1,
      explanation:
        "特性方程式 $\\lambda^2 + 2\\gamma\\lambda + \\omega_0^2 = 0$ の判別式 $D/4 = \\gamma^2 - \\omega_0^2 = 0$、すなわち $\\gamma = \\omega_0$ が臨界減衰。$\\gamma < \\omega_0$ は減衰振動、$\\gamma > \\omega_0$ は過減衰で収束が遅くなる"
    },
    {
      id: 11,
      cat: "振動・共鳴",
      difficulty: "大学標準",
      question: "減衰を伴う強制振動 $\\ddot{x} + 2\\gamma\\dot{x} + \\omega_0^2 x = (F_0/m)\\cos(\\omega t)$ で、外力の振動数が固有角振動数に一致したとき（$\\omega = \\omega_0$）、変位 $x(t)$ の外力に対する位相遅れ $\\delta$ はいくらか？",
      options: [
        "$0$",
        "$\\dfrac{\\pi}{4}$",
        "$\\dfrac{\\pi}{2}$",
        "$\\pi$"
      ],
      answer: 2,
      explanation:
        "位相遅れは $\\tan\\delta = \\frac{2\\gamma\\omega}{\\omega_0^2 - \\omega^2}$ で与えられる。$\\omega = \\omega_0$ では分母が 0 となり $\\delta = \\pi/2$（90°遅れ）。このとき速度 $\\dot{x}(t)$ が外力と完全に同位相になり、外力が1周期あたりに行う仕事（エネルギー吸収）が最大になる"
    },
    {
      id: 12,
      cat: "振動・共鳴",
      difficulty: "大学標準",
      question: "振動子の共鳴の鋭さを表す無次元量「Q値（Quality factor）」について正しい記述はどれか？",
      options: [
        "減衰 $\\gamma$ が大きいほど Q値は大きくなる",
        "$Q = \\omega_0 / (2\\gamma)$ で定義され、Q値が大きいほど共鳴ピークは鋭くエネルギー損失が小さい",
        "Q値は外力の振幅 $F_0$ に比例する",
        "臨界減衰のとき Q値は無限大になる"
      ],
      answer: 1,
      explanation:
        "$Q = \\frac{\\omega_0}{2\\gamma}$ は「1ラジアン振動する間に蓄えたエネルギーと散逸するエネルギーの比」に等しい。弱減衰では共鳴曲線の半値全幅 $\\Delta\\omega$ に対し $Q \\approx \\omega_0/\\Delta\\omega$ が成り立つ。臨界減衰では $Q = 1/2$"
    },
    {
      id: 13,
      cat: "振動・共鳴",
      difficulty: "大学上級",
      question: "同じ質量 $m$ の2質点を、壁とばね定数 $k$、質点間をばね定数 $k_c$ でつないだ対称2連成振動子の2つの基準角振動数 $\\omega_1, \\omega_2$ は？",
      options: [
        "$\\sqrt{\\dfrac{k}{m}}$ と $\\sqrt{\\dfrac{k + 2k_c}{m}}$",
        "$\\sqrt{\\dfrac{k}{m}}$ と $\\sqrt{\\dfrac{k + k_c}{m}}$",
        "$\\sqrt{\\dfrac{k - k_c}{m}}$ と $\\sqrt{\\dfrac{k + k_c}{m}}$",
        "$\\sqrt{\\dfrac{k_c}{m}}$ と $\\sqrt{\\dfrac{2k}{m}}$"
      ],
      answer: 0,
      explanation:
        "同相モード（$x_1 = x_2$）では中央ばねが伸縮しないため $\\omega_1 = \\sqrt{k/m}$。逆相モード（$x_1 = -x_2$）では中央ばねが $2x_1$ 伸縮するため復元力が $(k + 2k_c)x_1$ となり、$\\omega_2 = \\sqrt{(k + 2k_c)/m}$"
    },

    // 4. 中心力・ケプラー (4問)
    {
      id: 14,
      cat: "中心力・ケプラー",
      difficulty: "基礎〜大学1年",
      question: "ケプラーの第2法則（面積速度一定）は、力学におけるどの保存則と直接同値か？",
      options: [
        "運動量保存則",
        "力学的エネルギー保存則",
        "角運動量保存則",
        "質量保存則"
      ],
      answer: 2,
      explanation:
        "中心力場ではトルク $\\vec{\\tau} = \\vec{r}\\times\\vec{F} = \\vec{0}$ のため角運動量 $\\vec{L} = m\\vec{r}\\times\\vec{v}$ が保存する。面積速度は $\\frac{dA}{dt} = \\frac{1}{2}|\\vec{r}\\times\\vec{v}| = \\frac{L}{2m}$ なので、角運動量保存がそのまま面積速度一定を意味する"
    },
    {
      id: 15,
      cat: "中心力・ケプラー",
      difficulty: "大学標準",
      question: "万有引力場での動径運動を1次元問題に帰着させる「有効ポテンシャル $U_{\\text{eff}}(r)$」として正しい式は？",
      options: [
        "$U_{\\text{eff}}(r) = -\\dfrac{GMm}{r} - \\dfrac{L^2}{2mr^2}$",
        "$U_{\\text{eff}}(r) = -\\dfrac{GMm}{r} + \\dfrac{L^2}{2mr^2}$",
        "$U_{\\text{eff}}(r) = -\\dfrac{GMm}{r^2} + \\dfrac{L^2}{2mr}$",
        "$U_{\\text{eff}}(r) = +\\dfrac{GMm}{r} + \\dfrac{L^2}{mr^2}$"
      ],
      answer: 1,
      explanation:
        "全エネルギー $E = \\frac{1}{2}m\\dot{r}^2 + \\frac{1}{2}mr^2\\dot{\\theta}^2 - \\frac{GMm}{r}$ に $L = mr^2\\dot{\\theta}$ を代入すると、$E = \\frac{1}{2}m\\dot{r}^2 + \\left(-\\frac{GMm}{r} + \\frac{L^2}{2mr^2}\\right)$。第2項 $+\\frac{L^2}{2mr^2}$ は正の遠心力障壁で、$L\\neq 0$ の惑星が太陽に墜落するのを防ぐ"
    },
    {
      id: 16,
      cat: "中心力・ケプラー",
      difficulty: "基礎〜大学1年",
      question: "地表すれすれの円軌道速度（第一宇宙速度 $v_1$）と地球重力圏からの脱出速度（第二宇宙速度 $v_2$）の比 $v_2 / v_1$ は？",
      options: [
        "$\\sqrt{2}$",
        "$2$",
        "$\\pi / 2$",
        "$\\sqrt{3}$"
      ],
      answer: 0,
      explanation:
        "円軌道条件 $m v_1^2 / R = GMm/R^2$ より $v_1 = \\sqrt{GM/R}$。無限遠でのエネルギー $E = 0$ の条件 $\\frac{1}{2}m v_2^2 - GMm/R = 0$ より $v_2 = \\sqrt{2GM/R}$。よって $v_2 / v_1 = \\sqrt{2} \\approx 1.414$"
    },
    {
      id: 17,
      cat: "中心力・ケプラー",
      difficulty: "大学上級",
      question: "「ベルトランの定理」によれば、すべての束縛軌道が（近日点移動を起こさず）完全に閉曲線となる中心力ポテンシャル $U(r)$ は次の2種類に限られる。正しい組合せは？",
      options: [
        "$U \\propto -1/r$（逆二乗則）と $U \\propto r^2$（等方調和振動子）",
        "$U \\propto -1/r$ と $U \\propto -1/r^2$",
        "$U \\propto r^2$ と $U \\propto r^4$",
        "$U \\propto \\ln r$ と $U \\propto -1/r$"
      ],
      answer: 0,
      explanation:
        "中心力場で任意の束縛軌道が閉じるのは、ケプラー問題（$U=-k/r$、ルンゲ＝レンツベクトル保存）と3次元等方調和振動子（$U=\\frac{1}{2}kr^2$）の2つだけ。一般相対論の補正や他惑星の摂動が入ると逆二乗則からわずかにずれ、水星の近日点移動が生じる"
    },

    // 5. 非慣性系・剛体 (5問)
    {
      id: 18,
      cat: "非慣性系・剛体",
      difficulty: "大学標準",
      question: "角速度 $\\vec{\\omega}$ で等速回転する座標系において、回転系から見た速度 $\\vec{v}'$ で動く質量 $m$ の質点に働く「コリオリ力」の正確な表式は？",
      options: [
        "$-m(\\vec{\\omega} \\times \\vec{v}')$",
        "$-2m(\\vec{\\omega} \\times \\vec{v}')$",
        "$+2m(\\vec{\\omega} \\times \\vec{v}')$",
        "$-m\\vec{\\omega} \\times (\\vec{\\omega} \\times \\vec{r}')$"
      ],
      answer: 1,
      explanation:
        "回転系の加速度変換より、見かけの力はコリオリ力 $-2m(\\vec{\\omega}\\times\\vec{v}')$ と遠心力 $-m\\vec{\\omega}\\times(\\vec{\\omega}\\times\\vec{r}')$。係数 2 が重要で、北半球では水平運動する物体を進行方向に対して右向きに曲げる"
    },
    {
      id: 19,
      cat: "非慣性系・剛体",
      difficulty: "大学標準",
      question: "北緯 $\\phi$ の地点でフーコーの振り子を振動させたとき、振動面が1回転するのに要する周期 $T_{\\text{Foucault}}$ は？（地球の恒星日自転周期を $T_0 \\approx 24\\text{ h}$ とする）",
      options: [
        "$T_0 \\sin\\phi$",
        "$\\dfrac{T_0}{\\sin\\phi}$",
        "$\\dfrac{T_0}{\\cos\\phi}$",
        "$T_0$（緯度によらず一定）"
      ],
      answer: 1,
      explanation:
        "地球自転角速度の鉛直上向き成分は $\\Omega_z = \\Omega \\sin\\phi$ なので、振動面は北半球で時計回りに角速度 $\\Omega\\sin\\phi$ で回転する。1回転周期は $T_0 / \\sin\\phi$（北極で24時間、北緯35°の東京で約41.8時間、赤道では回転しない）"
    },
    {
      id: 20,
      cat: "非慣性系・剛体",
      difficulty: "基礎〜大学1年",
      question: "質量 $M$・半径 $R$ の①中実球、②中実円柱、③中空球殻、④細い円環 を同じ斜面の上から同時に滑らずに転がしたとき、最初にゴールするのはどれか？",
      options: [
        "① 中実球（$I = \\frac{2}{5}MR^2$）",
        "② 中実円柱（$I = \\frac{1}{2}MR^2$）",
        "③ 中空球殻（$I = \\frac{2}{3}MR^2$）",
        "④ 細い円環（$I = MR^2$）"
      ],
      answer: 0,
      explanation:
        "無滑り転がりの重心加速度は $a = \\frac{g\\sin\\theta}{1 + I/(MR^2)}$ で、質量 $M$ や半径 $R$ によらず、無次元係数 $c = I/(MR^2)$ が小さいほど速い。中実球は $c = 2/5 = 0.4$ で最小のため、並進エネルギーへの分配割合が最大になり最速でゴールする"
    },
    {
      id: 21,
      cat: "非慣性系・剛体",
      difficulty: "大学標準",
      question: "重心を通る軸まわりの慣性モーメントが $I_G$ である質量 $M$ の剛体を、そこから距離 $d$ だけ平行移動した軸まわりに回転させるときの慣性モーメント $I$ は？（平行軸の定理）",
      options: [
        "$I = I_G - Md^2$",
        "$I = I_G + Md^2$",
        "$I = I_G + \\dfrac{1}{2}Md^2$",
        "$I = \\sqrt{I_G^2 + (Md^2)^2}$"
      ],
      answer: 1,
      explanation:
        "シュタイナーの平行軸の定理 $I = I_G + Md^2$。任意の平行軸の組の中で、重心を通る軸の慣性モーメント $I_G$ が必ず最小になることもこの式から分かる"
    },
    {
      id: 22,
      cat: "非慣性系・剛体",
      difficulty: "大学上級",
      question: "3つの主慣性モーメントが $I_1 < I_2 < I_3$ と互いに異なる剛体を、外力トルクなしの無重力空間で回転させたとき、不安定になって周期的な180°反転（ジャニベコフ効果）を起こすのはどの主軸まわりの回転か？",
      options: [
        "最小主慣性モーメント軸（第1主軸 $I_1$）",
        "中間主慣性モーメント軸（第2主軸 $I_2$）",
        "最大主慣性モーメント軸（第3主軸 $I_3$）",
        "3軸すべてが不安定になる"
      ],
      answer: 1,
      explanation:
        "自由オイラー方程式を線形安定性解析すると、第2主軸（中間軸 $I_2$）まわりの微小摂動に対して $\\ddot{\\delta\\omega}_1 = +\\frac{(I_2-I_1)(I_3-I_2)}{I_1 I_3}\\Omega^2 \\delta\\omega_1$ と符号が正（指数関数的増大）になる。これを「中間軸の定理（テニスラケット定理）」と呼ぶ"
    },

    // 6. 連続体・発展 (2問)
    {
      id: 23,
      cat: "連続体・発展",
      difficulty: "大学標準",
      question: "張力 $T$、線密度 $\\rho$（単位長さあたりの質量）の一様な弦を伝わる微小横波の波動方程式 $\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\frac{\\partial^2 u}{\\partial x^2}$ における波速 $c$ はどれか？",
      options: [
        "$c = \\dfrac{T}{\\rho}$",
        "$c = \\sqrt{\\dfrac{T}{\\rho}}$",
        "$c = \\sqrt{\\dfrac{\\rho}{T}}$",
        "$c = \\sqrt{T\\rho}$"
      ],
      answer: 1,
      explanation:
        "微小要素 $\\Delta x$ の鉛直運動方程式 $\\rho\\Delta x \\frac{\\partial^2 u}{\\partial t^2} \\approx T\\left(\\left.\\frac{\\partial u}{\\partial x}\\right|_{x+\\Delta x} - \\left.\\frac{\\partial u}{\\partial x}\\right|_x\\right) = T\\frac{\\partial^2 u}{\\partial x^2}\\Delta x$ より、$c^2 = T/\\rho \\Rightarrow c = \\sqrt{T/\\rho}$"
    },
    {
      id: 24,
      cat: "連続体・発展",
      difficulty: "大学標準",
      question: "非圧縮・非粘性・定常流の流線に沿って成り立つベルヌーイの定理 $p + \\frac{1}{2}\\rho v^2 + \\rho g z = \\text{const}$ について、水平な管が急に細くなり流速 $v$ が増したとき静圧 $p$ はどうなるか？",
      options: [
        "流速が増した分だけ静圧 $p$ は上昇する",
        "動圧 $\\frac{1}{2}\\rho v^2$ が増える分、静圧 $p$ は低下する",
        "非圧縮なので静圧 $p$ は変化しない",
        "粘性がゼロなので流速も変化しない"
      ],
      answer: 1,
      explanation:
        "連続の式 $Av = \\text{const}$ より管が細くなると流速 $v$ が増大する。ベルヌーイの定理は単位体積あたりの力学的エネルギー保存に対応するため、運動エネルギー密度（動圧）$\\frac{1}{2}\\rho v^2$ が増えた分だけ静圧 $p$ が低下する（ベンチュリ効果）"
    }
  ];

  const GLOSSARY_ITEMS = [
    // 運動学・基礎
    { term: "慣性系", en: "Inertial Frame", cat: "基礎・運動学", formula: "$\\vec{F} = \\vec{0} \\Rightarrow \\ddot{\\vec{r}} = \\vec{0}$", desc: "外力が働かない自由粒子が等速直線運動（または静止）を続ける特別な座標系。ニュートンの第1法則がその存在を宣言する。" },
    { term: "極座標の加速度", en: "Polar Acceleration", cat: "基礎・運動学", formula: "$\\vec{a} = (\\ddot{r}-r\\dot{\\theta}^2)\\hat{e}_r + (r\\ddot{\\theta}+2\\dot{r}\\dot{\\theta})\\hat{e}_\\theta$", desc: "動径・方位角基底ベクトル自体が回転するため、向心加速度 $-r\\dot{\\theta}^2$ とコリオリ項 $2\\dot{r}\\dot{\\theta}$ が現れる" },
    { term: "フレネ＝セレの公式", en: "Frenet-Serret Frame", cat: "基礎・運動学", formula: "$\\vec{a} = \\dot{v}\\hat{t} + \\dfrac{v^2}{\\rho}\\hat{n}$", desc: "曲線軌道上の加速度を「速さの変化（接線加速度）」と「進行方向の曲がり（法線・向心加速度）」に直交分解する関係。" },
    { term: "終端速度", en: "Terminal Velocity", cat: "基礎・運動学", formula: "$v_\\infty = \\dfrac{mg}{b}$ (線形) / $\\sqrt{\\dfrac{mg}{c}}$ (二次)", desc: "重力などの駆動力と流体抵抗力が釣り合い、加速度がゼロになって到達する一定速度。" },
    { term: "ツィオルコフスキーの公式", en: "Tsiolkovsky Rocket Eq.", cat: "基礎・運動学", formula: "$\\Delta v = u_{\\text{ex}}\\ln\\!\\left(\\dfrac{m_0}{m}\\right)$", desc: "質量変化系の運動量保存から導かれるロケットの増速方程式。宇宙航行力学の出発点。" },
    { term: "束縛力", en: "Constraint Force", cat: "基礎・運動学", formula: "$\\vec{N}\\cdot\\delta\\vec{r} = 0$", desc: "斜面・糸・レールなど幾何学的制約を満たすために生じる力。仮想変位に対して仕事をしないものを理想束縛と呼ぶ。" },
    { term: "ガリレイ変換", en: "Galilean Transformation", cat: "基礎・運動学", formula: "$\\vec{r}' = \\vec{r} - \\vec{V}t, \\; t' = t$", desc: "一定速度 $\\vec{V}$ で動く慣性系同士を結ぶ座標変換。加速度 $\\vec{a}'=\\vec{a}$ とニュートン運動方程式を不変に保つ。" },

    // エネルギー・衝突・質点系
    { term: "保存力", en: "Conservative Force", cat: "エネルギー・保存則", formula: "$\\vec{F} = -\\nabla U \\iff \\nabla\\times\\vec{F} = \\vec{0}$", desc: "仕事が経路によらず始点と終点のみで決まる力。ポテンシャルエネルギー $U(\\vec{r})$ を定義できる。" },
    { term: "仕事・エネルギー定理", en: "Work-Energy Theorem", cat: "エネルギー・保存則", formula: "$\\Delta K = \\int_{C} \\vec{F}\\cdot d\\vec{r}$", desc: "質点に働く合力が行った仕事は、保存力か非保存力かに関わらず常に運動エネルギーの変化に等しい。" },
    { term: "安定平衡・不安定平衡", en: "Stable / Unstable Equilibrium", cat: "エネルギー・保存則", formula: "$U'(x_0)=0,\\; U''(x_0)>0\\text{ (安定)}$", desc: "ポテンシャルの極小点では復元力が働き微小振動する（安定）。極大点 $U''<0$ ではわずかなズレで離れていく（不安定）。" },
    { term: "求積法（1次元）", en: "Quadrature Method", cat: "エネルギー・保存則", formula: "$t - t_0 = \\pm\\int_{x_0}^{x} \\dfrac{dx'}{\\sqrt{\\frac{2}{m}(E-U(x'))}}$", desc: "エネルギー保存則から1階微分方程式を分離し、定積分だけで1次元運動の軌道 $x(t)$ と周期を求める手法。" },
    { term: "ケーニッヒの定理", en: "König's Theorem", cat: "エネルギー・保存則", formula: "$K = \\dfrac{1}{2}M V_G^2 + \\sum_i \\dfrac{1}{2}m_i v_i'^2$", desc: "多質点系・剛体の全運動エネルギー（および角運動量）が、重心自体の運動と重心まわりの相対運動に厳密分離できる定理。" },
    { term: "換算質量", en: "Reduced Mass", cat: "エネルギー・保存則", formula: "$\\mu = \\dfrac{m_1 m_2}{m_1 + m_2}$", desc: "相互作用する2体問題を、重心静止系での等価な1体問題 $\\mu\\ddot{\\vec{r}} = \\vec{F}_{12}$ へ還元するとき現れる有効質量。" },
    { term: "反発係数", en: "Coefficient of Restitution", cat: "エネルギー・保存則", formula: "$e = -\\dfrac{v_{1n}' - v_{2n}'}{v_{1n} - v_{2n}} \\in [0, 1]$", desc: "衝突前後の法線方向相対速度の比。$e=1$ は完全弾性衝突（運動エネルギー保存）、$e=0$ は完全非弾性衝突（合体）。" },
    { term: "ビリアル定理", en: "Virial Theorem", cat: "エネルギー・保存則", formula: "$2\\langle K \\rangle = \\langle \\sum \\vec{r}_i \\cdot \\nabla_i U \\rangle = n\\langle U \\rangle$", desc: "ポテンシャルが $r^n$ の斉次関数の束縛系で成り立つ時間平均関係。重力（$n=-1$）では $2\\langle K\\rangle = -\\langle U\\rangle$。" },

    // 振動・波動
    { term: "単振動（調和振動子）", en: "Simple Harmonic Oscillator", cat: "振動・共鳴", formula: "$\\ddot{x} + \\omega_0^2 x = 0$", desc: "任意の安定平衡点まわりの微小振動はテイラー展開により単振動に帰着する。物理学全体で最も普遍的なモデル。" },
    { term: "臨界減衰", en: "Critical Damping", cat: "振動・共鳴", formula: "$\\gamma = \\omega_0,\\quad x(t)=(A+Bt)e^{-\\omega_0 t}$", desc: "オーバーシュート（振動）を起こさず最短時間で平衡位置へ収束する境界条件。自動車ダンパーやドアクローザーの設計指針。" },
    { term: "強制振動と共鳴", en: "Forced Resonance", cat: "振動・共鳴", formula: "$A(\\omega) = \\dfrac{F_0/m}{\\sqrt{(\\omega_0^2-\\omega^2)^2 + (2\\gamma\\omega)^2}}$", desc: "周期外力の振動数 $\\omega$ が固有角振動数 $\\omega_0$ に近づくと振幅が急増し、$\\omega=\\omega_0$ で位相遅れが $\\pi/2$ となる現象。" },
    { term: "Q値", en: "Quality Factor", cat: "振動・共鳴", formula: "$Q = \\dfrac{\\omega_0}{2\\gamma} \\approx \\dfrac{\\omega_0}{\\Delta\\omega}$", desc: "振動子のエネルギー保持性能と共鳴ピークの鋭さを測る無次元指標。水晶振動子では $10^4\\sim 10^6$ に達する。" },
    { term: "基準振動（ノーマルモード）", en: "Normal Modes", cat: "振動・共鳴", formula: "$\\det(\\mathbf{K} - \\omega^2\\mathbf{M}) = 0$", desc: "連成振動系で全質点が同一の振動数・一定の振幅比で調和振動する固有状態。一般の運動はその重ね合わせで表せる。" },

    // 中心力・天体力学
    { term: "角運動量とトルク", en: "Angular Momentum & Torque", cat: "中心力・軌道", formula: "$\\vec{L} = \\vec{r}\\times\\vec{p},\\quad \\dfrac{d\\vec{L}}{dt} = \\vec{\\tau} = \\vec{r}\\times\\vec{F}$", desc: "回転運動の勢いを表す擬ベクトル量。外力トルクがゼロ（中心力など）のとき厳密に保存する。" },
    { term: "有効ポテンシャル", en: "Effective Potential", cat: "中心力・軌道", formula: "$U_{\\text{eff}}(r) = U(r) + \\dfrac{L^2}{2mr^2}$", desc: "角運動量保存を使って方位角運動を遠心力ポテンシャルに繰り込み、3次元中心力問題を1次元動径問題に帰着させる手法。" },
    { term: "ビネの公式", en: "Binet's Equation", cat: "中心力・軌道", formula: "$\\dfrac{d^2 u}{d\\theta^2} + u = -\\dfrac{m}{L^2 u^2} F(1/u) \\quad (u = 1/r)$", desc: "中心力 $F(r)$ から軌道の幾何学的形状 $r(\\theta)$ を直接求める変換方程式。逆二乗則から即座に円錐曲線が導かれる。" },
    { term: "ケプラーの3法則", en: "Kepler's Laws", cat: "中心力・軌道", formula: "$r(\\theta)=\\dfrac{\\ell}{1+e\\cos\\theta},\\; \\dot{A}=\\dfrac{L}{2m},\\; T^2=\\dfrac{4\\pi^2}{GM}a^3$", desc: "①楕円軌道 ②面積速度一定 ③公転周期の2乗は長半径の3乗に比例。万有引力の法則からすべて演繹される。" },
    { term: "ベルトランの定理", en: "Bertrand's Theorem", cat: "中心力・軌道", formula: "$U(r) = -\\dfrac{k}{r}$ または $U(r) = \\dfrac{1}{2}kr^2$", desc: "すべての束縛軌道が閉じる中心力ポテンシャルは逆二乗則と等方調和振動子のみであることを示す深遠な定理。" },
    { term: "ラザフォード散乱", en: "Rutherford Scattering", cat: "中心力・軌道", formula: "$\\dfrac{d\\sigma}{d\\Omega} = \\left(\\dfrac{k}{4E}\\right)^2 \\dfrac{1}{\\sin^4(\\theta/2)}$", desc: "逆二乗の斥力（クーロン力）による双曲線散乱の微分散乱断面積。原子核の発見を決定づけた歴史的公式。" },
    { term: "ルンゲ＝レンツベクトル", en: "Laplace-Runge-Lenz Vector", cat: "中心力・軌道", formula: "$\\vec{A} = \\vec{p}\\times\\vec{L} - m k \\hat{e}_r$", desc: "ケプラー問題特有の隠れた保存量。楕円軌道の近日点方向と離心率を固定し、軌道が歳差せずに閉じる理由を与える。" },

    // 非慣性系
    { term: "コリオリ力", en: "Coriolis Force", cat: "非慣性系", formula: "$\\vec{F}_{\\text{Cor}} = -2m(\\vec{\\omega}\\times\\vec{v}')$", desc: "回転座標系で運動する物体に働く見かけの力。台風・貿易風・海流の渦巻きやフーコー振り子の回転を生む。" },
    { term: "遠心力", en: "Centrifugal Force", cat: "非慣性系", formula: "$\\vec{F}_{\\text{cf}} = -m\\vec{\\omega}\\times(\\vec{\\omega}\\times\\vec{r}')$", desc: "回転軸から垂直に外向きへ働く見かけの力。ポテンシャル $U_{\\text{cf}} = -\\frac{1}{2}m(\\vec{\\omega}\\times\\vec{r}')^2$ をもつ保存力。" },
    { term: "オイラー力", en: "Euler Force", cat: "非慣性系", formula: "$\\vec{F}_{\\text{Euler}} = -m(\\dot{\\vec{\\omega}}\\times\\vec{r}')$", desc: "回転系の角速度 $\\vec{\\omega}$ が時間変化する（角加速度がある）ときにだけ現れる接線方向の見かけの力。" },
    { term: "フーコーの振り子", en: "Foucault Pendulum", cat: "非慣性系", formula: "$\\Omega_z = \\Omega_{\\oplus}\\sin\\phi,\\quad T = \\dfrac{24\\text{ h}}{\\sin\\phi}$", desc: "地球の自転を地上実験だけで直接実証する長大振り子。コリオリ力により振動面が緯度 $\\phi$ に応じた速さで歳差する。" },

    // 剛体力学
    { term: "慣性モーメント", en: "Moment of Inertia", cat: "剛体力学", formula: "$I = \\int r_\\perp^2 \\, dm$", desc: "固定軸まわりの回転しにくさを表すスカラー量。並進運動における質量 $m$ の役割を担う。" },
    { term: "平行軸・垂直軸の定理", en: "Parallel & Perpendicular Axis", cat: "剛体力学", formula: "$I = I_G + Md^2,\\qquad I_z = I_x + I_y\\text{ (平面)}$", desc: "剛体の慣性モーメントを毎回積分せずに別軸へ変換できる2大実用定理。" },
    { term: "慣性テンソル", en: "Inertia Tensor", cat: "剛体力学", formula: "$I_{ij} = \\int (\\delta_{ij} r^2 - x_i x_j)\\,dm,\\quad \\vec{L} = \\mathbf{I}\\vec{\\omega}$", desc: "3次元剛体の回転応答を表す $3\\times 3$ 実対称テンソル。主慣性軸にとれば対角化され、3つの主慣性モーメント $(I_1,I_2,I_3)$ が現れる。" },
    { term: "オイラーの運動方程式", en: "Euler's Equations", cat: "剛体力学", formula: "$I_1\\dot{\\omega}_1 + (I_3-I_2)\\omega_2\\omega_3 = \\tau_1$ (巡回)", desc: "剛体に固定した主慣性軸系で記述した3次元回転の運動方程式。独楽の歳差や宇宙機の姿勢制御の基礎。" },
    { term: "中間軸の定理", en: "Tennis Racket / Dzhanibekov", cat: "剛体力学", formula: "$I_1 < I_2 < I_3 \\Rightarrow \\text{第2主軸は不安定}$", desc: "3つの主慣性モーメントが異なる自由剛体は最小・最大軸まわりには安定回転するが、中間軸まわりでは周期的に180°反転する。" },
    { term: "歳差運動（プリセッション）", en: "Gyroscopic Precession", cat: "剛体力学", formula: "$\\Omega_p \\approx \\dfrac{Mgl}{I_3\\omega_s}$ (高速スピン近似)", desc: "重力トルクが角運動量の向きを水平方向に変化させることで、独楽の回転軸が鉛直軸のまわりをゆっくり回る運動。" },

    // 連続体・解析力学接続
    { term: "弦の波動方程式", en: "1D Wave Equation", cat: "連続体・発展", formula: "$\\dfrac{\\partial^2 u}{\\partial t^2} = c^2\\dfrac{\\partial^2 u}{\\partial x^2},\\quad c = \\sqrt{\\dfrac{T}{\\rho}}$", desc: "無限自由度の連続体（弦・弾性棒）にニュートンの運動方程式を適用して得られる線形偏微分方程式。" },
    { term: "ベルヌーイの定理", en: "Bernoulli's Principle", cat: "連続体・発展", formula: "$p + \\dfrac{1}{2}\\rho v^2 + \\rho g z = \\text{const}$", desc: "非圧縮・非粘性・定常流の流線上で成り立つ流体のエネルギー保存則。揚力やベンチュリ計の基礎。" },
    { term: "オイラー＝ラグランジュ方程式", en: "Euler-Lagrange Equation", cat: "連続体・発展", formula: "$\\dfrac{d}{dt}\\!\\left(\\dfrac{\\partial L}{\\partial \\dot{q}_i}\\right) - \\dfrac{\\partial L}{\\partial q_i} = 0,\\quad L = T - U$", desc: "ニュートン力学を一般化座標と最小作用の原理 $\\delta\\int L\\,dt=0$ で再定式化した解析力学の基本方程式。" }
  ];

  const SEARCH_SECTIONS = [
    { id: "hero", label: "トップ・ニュートンの大砲", kind: "セクション", desc: "初速で変わる放物線・第一宇宙速度・楕円軌道・脱出速度の実験" },
    { id: "kinematics", label: "第1章 運動学と座標系", kind: "章", desc: "位置・速度・加速度、極座標の微分、向心・コリオリ項、フレネ＝セレ公式" },
    { id: "sim-coords", label: "実験室1：座標系ベクトル分解ラボ", kind: "シミュレーター", desc: "直交座標・極座標・接線法線成分のリアルタイム比較" },
    { id: "newton", label: "第2章 ニュートンの運動法則と微分方程式", kind: "章", desc: "三法則、空気抵抗（線形・二次）、終端速度、ロケット方程式、摩擦" },
    { id: "sim-projectile", label: "実験室2：空気抵抗つき斜方投射ラボ", kind: "シミュレーター", desc: "真空放物線 vs 線形抵抗 vs 二次抵抗の軌道比較" },
    { id: "energy", label: "第3章 仕事・エネルギー・保存力", kind: "章", desc: "保存力の4条件、回転ゼロ、ポテンシャル曲線、安定平衡、求積法" },
    { id: "sim-potential", label: "実験室3：ポテンシャル井戸＆位相空間ラボ", kind: "シミュレーター", desc: "二重井戸・レナード＝ジョーンズ・振り子の転回点と位相軌道" },
    { id: "momentum", label: "第4章 運動量保存・衝突・質点系", kind: "章", desc: "重心運動、ケーニッヒの定理、換算質量、2体問題、2次元弾性衝突" },
    { id: "sim-collision", label: "実験室4：2次元衝突＆重心系・実験室系ラボ", kind: "シミュレーター", desc: "実験室系と重心系のリアルタイム切替、反発係数、90°直交散乱" },
    { id: "oscillation", label: "第5章 振動・減衰・強制共鳴・連成振動", kind: "章", desc: "臨界減衰、共鳴曲線、位相遅れ、Q値、基準振動（ノーマルモード）" },
    { id: "sim-oscillator", label: "実験室5：共鳴スペクトル＆連成振動子ラボ", kind: "シミュレーター", desc: "強制振動の振幅・位相曲線と2質量3ばね連成振動のうなり" },
    { id: "central-force", label: "第6章 中心力・ケプラー運動・散乱", kind: "章", desc: "角運動量保存、有効ポテンシャル、ビネの公式、ベルトランの定理、ラザフォード散乱" },
    { id: "sim-kepler", label: "実験室6：中心力・有効ポテンシャル＆近日点移動ラボ", kind: "シミュレーター", desc: "面積速度スイープ、離心率、摂動による近日点移動、斥力散乱" },
    { id: "noninertial", label: "第7章 非慣性系とみかけの力", kind: "章", desc: "回転座標系、コリオリ力、遠心力、オイラー力、台風、フーコーの振り子" },
    { id: "sim-coriolis", label: "実験室7：慣性系 vs 回転系＆フーコー振り子ラボ", kind: "シミュレーター", desc: "慣性系と回転系の同期2画面シミュレーションと緯度別歳差" },
    { id: "rigid-body", label: "第8章 剛体の力学（慣性テンソル・オイラー方程式）", kind: "章", desc: "慣性モーメント、平行軸の定理、斜面転がり、主慣性軸、ジャニベコフ効果、歳差" },
    { id: "sim-rigid", label: "実験室8：斜面転がり競争 ＆ 3Dジャニベコフ効果ラボ", kind: "シミュレーター", desc: "5種剛体の転がり競争と3Dオイラー方程式＋クォータニオン姿勢シミュレーター" },
    { id: "bridge", label: "第9章 連続体・流体入門 ＆ 解析力学への接続", kind: "章", desc: "弾性体・弦の波動方程式・ベルヌーイの定理・ナビエ＝ストークス・解析力学/量子力学マップ" },
    { id: "quiz", label: "第10章 力学マスター演習クイズ（24問）", kind: "演習", desc: "カテゴリ別・難易度別の4択問題と数式付き詳細解説・弱点復習機能" },
    { id: "glossary", label: "力学用語・公式辞典（40語）", kind: "辞典", desc: "大学力学の重要概念と公式をリアルタイム全文検索" }
  ];

  const VIDEO_LESSONS = [
    {
      num: "01",
      slug: "01-newtons-cannon",
      chapterId: "hero",
      chapterLabel: "イントロ",
      title: "ニュートンの大砲：放物落下から宇宙軌道へ",
      formula: "$v_1 = \\sqrt{GM/R},\\; v_2 = \\sqrt{2}\\,v_1$",
      desc: "初速を上げるだけで高校の放物落下から円軌道・楕円軌道・第二宇宙速度脱出へ連続遷移する様子をRK4で可視化。",
      duration: "0:15"
    },
    {
      num: "02",
      slug: "02-calculus-kinematics",
      chapterId: "kinematics",
      chapterLabel: "第1章 運動学",
      title: "位置・速度・加速度の微積分関係",
      formula: "$v = \\dot{x},\\; a = \\ddot{x},\\; \\Delta x = \\int v\\,dt$",
      desc: "位置グラフの接線の傾き＝速度、速度グラフの符号付き面積＝変位となる微積分の対応を3段同期グラフで解説。",
      duration: "0:15"
    },
    {
      num: "03",
      slug: "03-frenet-serret",
      chapterId: "kinematics",
      chapterLabel: "第1章 運動学",
      title: "フレネ＝セレ枠：接線加速度と法線（向心）加速度",
      formula: "$\\vec{a} = \\dot{v}\\hat{t} + \\frac{v^2}{\\rho}\\hat{n}$",
      desc: "曲線軌道に沿う接触円（曲率半径 $\\rho$）の変化と、加速度の接線・法線直交分解をリアルタイム表示。",
      duration: "0:15"
    },
    {
      num: "04",
      slug: "04-polar-coordinates",
      chapterId: "kinematics",
      chapterLabel: "第1章 運動学",
      title: "平面極座標の基底回転と加速度の4項",
      formula: "$\\vec{a} = (\\ddot{r}-r\\dot{\\theta}^2)\\hat{e}_r + (r\\ddot{\\theta}+2\\dot{r}\\dot{\\theta})\\hat{e}_\\theta$",
      desc: "質点とともに回転する基底 $(\\hat{e}_r, \\hat{e}_\\theta)$ の時間微分から、向心項とコリオリ項が生まれる仕組みを分解。",
      duration: "0:15"
    },
    {
      num: "05",
      slug: "05-newtons-three-laws",
      chapterId: "newton",
      chapterLabel: "第2章 運動法則",
      title: "ニュートンの運動三法則：慣性・F=ma・作用反作用",
      formula: "$\\vec{F} = \\frac{d\\vec{p}}{dt},\\; \\vec{F}_{12} = -\\vec{F}_{21}$",
      desc: "等速直線運動（慣性）・質量差による加速度の違い・ばね反発による運動量保存を3パネル同時比較。",
      duration: "0:15"
    },
    {
      num: "06",
      slug: "06-air-resistance-fall",
      chapterId: "newton",
      chapterLabel: "第2章 運動法則",
      title: "空気抵抗のある落下と終端速度",
      formula: "$m\\dot{v} = mg - bv \\;/\\; mg - cv^2$",
      desc: "真空・線形抵抗・二次抵抗の3物体を同時落下させ、時定数 $\\tau$ と終端速度 $v_\\infty$ への漸近を比較。",
      duration: "0:15"
    },
    {
      num: "07",
      slug: "07-projectile-drag",
      chapterId: "newton",
      chapterLabel: "第2章 運動法則",
      title: "空気抵抗つき斜方投射と最適発射角（45°未満）",
      formula: "$\\ddot{\\vec{r}} = \\vec{g} - k_1\\vec{v} - k_2|\\vec{v}|\\vec{v}$",
      desc: "空気抵抗下では弾道が非対称になり、最大到達距離を与える最適角が $45^\\circ$ より低くなる理由を検証。",
      duration: "0:15"
    },
    {
      num: "08",
      slug: "08-rocket-equation",
      chapterId: "newton",
      chapterLabel: "第2章 運動法則",
      title: "ツィオルコフスキーのロケット方程式",
      formula: "$\\Delta v = u_{\\text{ex}}\\ln(m_0/m)$",
      desc: "燃料噴射による質量減少と対数的な増速曲線を描画し、$m = m_0/e$ で $\\Delta v = u_{\\text{ex}}$ となる壁を解説。",
      duration: "0:15"
    },
    {
      num: "09",
      slug: "09-friction-incline",
      chapterId: "newton",
      chapterLabel: "第2章 運動法則",
      title: "静止摩擦の臨界角と動摩擦・エネルギー散逸",
      formula: "$f_s \\le \\mu_s N \\;(\\tan\\theta_c=\\mu_s),\\; f_k = \\mu_k N$",
      desc: "斜面角 $\\theta$ を上げていくと臨界角で静止摩擦から動摩擦へ急落し、熱エネルギー散逸が始まる瞬間を追跡。",
      duration: "0:15"
    },
    {
      num: "10",
      slug: "10-lorentz-cyclotron",
      chapterId: "newton",
      chapterLabel: "第2章 運動法則",
      title: "ローレンツ力とサイクロトロン運動（仕事をしない力）",
      formula: "$m\\dot{\\vec{v}} = q\\vec{v}\\times\\vec{B},\\; \\omega_c = |q|B/m$",
      desc: "常に速度と直交するため仕事をせず、速さが異なっても1周の周期が完全一致するサイクロトロン運動を可視化。",
      duration: "0:15"
    },
    {
      num: "11",
      slug: "11-conservative-force",
      chapterId: "energy",
      chapterLabel: "第3章 エネルギー",
      title: "保存力の経路独立性と周回積分ゼロ",
      formula: "$\\vec{F}=-\\nabla U \\Leftrightarrow \\oint \\vec{F}\\cdot d\\vec{r}=0$",
      desc: "異なる2経路での仕事の一致と閉ループ帰還時の合計ゼロを、非保存力（動摩擦）と対比して直感的に理解。",
      duration: "0:15"
    },
    {
      num: "12",
      slug: "12-potential-phase-space",
      chapterId: "energy",
      chapterLabel: "第3章 エネルギー",
      title: "ポテンシャル井戸と位相空間 (x, p) のトポロジー",
      formula: "$U(x)=x^4-2x^2,\\; E=\\frac{1}{2}p^2+U(x)$",
      desc: "二重井戸ポテンシャルでの局在振動からセパラトリクス ($E=0$) を越えた大域振動への軌道変化を同期描画。",
      duration: "0:15"
    },
    {
      num: "13",
      slug: "13-pendulum-nonlinear",
      chapterId: "energy",
      chapterLabel: "第3章 エネルギー",
      title: "大振幅振り子と位相空間の往復・回転遷移",
      formula: "$\\ddot{\\theta} = -(g/l)\\sin\\theta,\\; E_{\\text{sep}} = 2mgl$",
      desc: "非線形単振り子の往復振動（閉じた目玉軌道）と最高点越えの連続回転（開曲線）を位相ポートレートで対比。",
      duration: "0:15"
    },
    {
      num: "14",
      slug: "14-center-of-mass-two-body",
      chapterId: "momentum",
      chapterLabel: "第4章 質点系・衝突",
      title: "2体問題の分離：重心運動と換算質量",
      formula: "$M\\ddot{\\vec{R}}=\\vec{0},\\; \\mu\\ddot{\\vec{r}}=\\vec{F}_{12}$",
      desc: "複雑に絡み合う2天体の軌道が「等速直進する重心」と「換算質量 $\\mu$ の単純な相対楕円」に分離する美しさを可視化。",
      duration: "0:15"
    },
    {
      num: "15",
      slug: "15-2d-collision-frames",
      chapterId: "momentum",
      chapterLabel: "第4章 質点系・衝突",
      title: "2次元弾性衝突：実験室系 vs 重心系 ＆ 90°定理",
      formula: "$\\vec{v}_0=\\vec{v}_1+\\vec{v}_2 \\Rightarrow \\vec{v}_1\\cdot\\vec{v}_2=0$",
      desc: "等質量の2次元弾性衝突で実験室系が必ず $90^\\circ$ 直交する現象と、重心系の完全対称な跳ね返りを同時表示。",
      duration: "0:15"
    },
    {
      num: "16",
      slug: "16-damped-oscillation",
      chapterId: "oscillation",
      chapterLabel: "第5章 振動・共鳴",
      title: "減衰振動の3レジーム比較（減衰・臨界・過減衰）",
      formula: "$\\ddot{x} + 2\\gamma\\dot{x} + \\omega_0^2 x = 0$",
      desc: "3つのばね振り子を同時解放し、臨界減衰 ($\\gamma = \\omega_0$) がオーバーシュートせず最速収束する様子を実証。",
      duration: "0:15"
    },
    {
      num: "17",
      slug: "17-forced-resonance",
      chapterId: "oscillation",
      chapterLabel: "第5章 振動・共鳴",
      title: "強制共鳴と位相遅れ 90° の本質",
      formula: "$A(\\omega)=\\frac{F_0/m}{\\sqrt{(\\omega_0^2-\\omega^2)^2+(2\\gamma\\omega)^2}}$",
      desc: "外力振動数 $\\omega$ を掃引し、共鳴点 $\\omega=\\omega_0$ で位相遅れが $90^\\circ$ を横切り速度と外力が同位相になる瞬間を捉える。",
      duration: "0:15"
    },
    {
      num: "18",
      slug: "18-coupled-normal-modes",
      chapterId: "oscillation",
      chapterLabel: "第5章 振動・共鳴",
      title: "2連成振動子：基準振動とエネルギー交換（うなり）",
      formula: "$\\omega_1=\\sqrt{k/m},\\; \\omega_2=\\sqrt{(k+2k_c)/m}$",
      desc: "同相・逆相の2基準モードに加え、片側励起でエネルギーが $m_1 \\leftrightarrow m_2$ を行き来するうなりを可視化。",
      duration: "0:15"
    },
    {
      num: "19",
      slug: "19-kepler-equal-areas",
      chapterId: "central-force",
      chapterLabel: "第6章 中心力・軌道",
      title: "ケプラー第2法則（面積速度一定）と有効ポテンシャル",
      formula: "$\\frac{dA}{dt}=\\frac{L}{2m}=\\text{const.},\\; U_{\\text{eff}}=-\\frac{GMm}{r}+\\frac{L^2}{2mr^2}$",
      desc: "等時間ごとに掃く扇形面積の同一性と、有効ポテンシャルの谷の中で往復する動径運動を連動アニメーション化。",
      duration: "0:15"
    },
    {
      num: "20",
      slug: "20-perihelion-precession",
      chapterId: "central-force",
      chapterLabel: "第6章 中心力・軌道",
      title: "ベルトランの定理と近日点移動（歳差軌道）",
      formula: "$F\\propto -r^{-2}$ (閉軌道) vs $F\\propto -r^{-2.16}$ (歳差)",
      desc: "逆二乗則の閉じたケプラー楕円と、べき指数がわずかにずれた瞬間に近日点が回転し始めるロゼット軌道を並列比較。",
      duration: "0:15"
    },
    {
      num: "21",
      slug: "21-rutherford-scattering",
      chapterId: "central-force",
      chapterLabel: "第6章 中心力・軌道",
      title: "ラザフォード斥力散乱：衝突係数と双曲線軌道",
      formula: "$\\tan(\\theta/2)=\\frac{k}{2Eb},\\; \\frac{d\\sigma}{d\\Omega}\\propto \\sin^{-4}(\\theta/2)$",
      desc: "複数の衝突係数 $b$ で原子核へ入射した粒子群の双曲線散乱と、小 $b$ での大角度後方散乱をシミュレーション。",
      duration: "0:15"
    },
    {
      num: "22",
      slug: "22-coriolis-rotating-disk",
      chapterId: "noninertial",
      chapterLabel: "第7章 非慣性系",
      title: "コリオリ力：慣性系の直線運動 vs 回転系の曲線軌道",
      formula: "$\\vec{F}_{\\text{Cor}} = -2m(\\vec{\\omega}\\times\\vec{v}')$",
      desc: "慣性系では一直線に等速運動する球が、回転円盤上の観測者からは右へ曲がる軌道に見える仕組みを2画面同期描画。",
      duration: "0:15"
    },
    {
      num: "23",
      slug: "23-foucault-pendulum",
      chapterId: "noninertial",
      chapterLabel: "第7章 非慣性系",
      title: "フーコーの振り子と緯度別歳差（北極・東京・赤道）",
      formula: "$\\Omega_z = \\Omega_\\oplus\\sin\\phi,\\; T = 24\\text{h}/\\sin\\phi$",
      desc: "北極 ($90^\\circ$)・東京 ($35.7^\\circ$)・赤道 ($0^\\circ$) の3地点で振り子振動面の回転速度が $\\sin\\phi$ に比例する様子を比較。",
      duration: "0:15"
    },
    {
      num: "24",
      slug: "24-rolling-race",
      chapterId: "rigid-body",
      chapterLabel: "第8章 剛体力学",
      title: "剛体の斜面転がり競争と慣性モーメント係数 c",
      formula: "$a = \\frac{g\\sin\\theta}{1+c},\\; c = I/(MR^2)$",
      desc: "中実球・円柱・中空球殻・細い円環を斜面同時スタートさせ、並進と回転へのエネルギー配分比が勝敗を決める理由を図解。",
      duration: "0:15"
    },
    {
      num: "25",
      slug: "25-dzhanibekov-effect",
      chapterId: "rigid-body",
      chapterLabel: "第8章 剛体力学",
      title: "3Dジャニベコフ効果（中間軸の定理・オイラー方程式）",
      formula: "$I_1 < I_2 < I_3 \\Rightarrow I_2\\text{ 軸は不安定反転}$",
      desc: "クォータニオンRK4で解いた3D自由剛体が、角運動量 $\\vec{L}$ とエネルギー $T$ を保ったまま180°反転を繰り返す様子を再現。",
      duration: "0:15"
    },
    {
      num: "26",
      slug: "26-parallel-axis-torque",
      chapterId: "rigid-body",
      chapterLabel: "第8章 剛体力学",
      title: "平行軸の定理と回転の運動方程式",
      formula: "$I = I_G + Md^2,\\; I\\dot{\\omega} = \\tau$",
      desc: "同じ棒に同じトルクをかけても、重心軸 ($\\frac{1}{12}ML^2$) と端点軸 ($\\frac{1}{3}ML^2$) では角加速度が4倍違うことを対比。",
      duration: "0:15"
    },
    {
      num: "27",
      slug: "27-wave-equation-string",
      chapterId: "bridge",
      chapterLabel: "第9章 連続体・発展",
      title: "弦の波動方程式：進行波の重ね合わせと定常波",
      formula: "$\\frac{\\partial^2 u}{\\partial t^2} = c^2\\frac{\\partial^2 u}{\\partial x^2},\\; c=\\sqrt{T/\\rho}$",
      desc: "左右へ進む2つの進行波の合成から基本振動・2倍音・3倍音の定常波（節と腹）が立ち上がる様子を可視化。",
      duration: "0:15"
    },
    {
      num: "28",
      slug: "28-bernoulli-venturi",
      chapterId: "bridge",
      chapterLabel: "第9章 連続体・発展",
      title: "ベルヌーイの定理とベンチュリ管（流速と圧力）",
      formula: "$p + \\frac{1}{2}\\rho v^2 = \\text{const.},\\; A_1 v_1 = A_2 v_2$",
      desc: "管の絞り部で流線が密になって流体粒子が加速するにつれ、液柱の高さ（静圧 $p$）が大きく下がる現象を描画。",
      duration: "0:15"
    },
    {
      num: "29",
      slug: "29-reynolds-laminar-turbulent",
      chapterId: "bridge",
      chapterLabel: "第9章 連続体・発展",
      title: "レイノルズ数と層流・カルマン渦列の遷移",
      formula: "$\\text{Re} = \\rho U L / \\mu$",
      desc: "低レイノルズ数の滑らかな対称層流と、高レイノルズ数で円柱背後に交互の渦が連なるカルマン渦列を上下同時比較。",
      duration: "0:15"
    },
    {
      num: "30",
      slug: "30-least-action-bridge",
      chapterId: "bridge",
      chapterLabel: "第9章 連続体・発展",
      title: "最小作用の原理 δS = 0：解析力学への架け橋",
      formula: "$S[q]=\\int(T-U)\\,dt,\\; \\delta S = 0$",
      desc: "始点と終点を固定した試行経路を変形させると、作用積分 $S$ が真のニュートン放物軌道で厳密に極小になる瞬間を可視化。",
      duration: "0:15"
    }
  ];

  return {
    NEWTON_MODELS,
    INERTIA_TABLE,
    QUIZ_QUESTIONS,
    GLOSSARY_ITEMS,
    SEARCH_SECTIONS,
    VIDEO_LESSONS
  };
})();
