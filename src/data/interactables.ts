import { CAFE } from '../data/constants'
import { WISH_TREE_POS } from '../three/world/colliders'

export interface InteractPoint {
  id: string
  label: string
  hint: string
  pos: [number, number, number]
  radius: number
  /** 第一阶段的轻量反馈文案；第二阶段替换为完整模块 */
  lines: string[]
}

const F2 = CAFE.floor2
const RF = CAFE.roof

export const INTERACTS: InteractPoint[] = [
  {
    id: 'ticket',
    label: '打卡小票机',
    hint: 'ORDER #1030',
    pos: [3.0, 0, -2.9],
    radius: 1.7,
    lines: ['🧾 小票机正在预热……第二阶段会吐出带锯齿边的 ORDER #1030 纪念小票。'],
  },
  {
    id: 'booth',
    label: '4 CUTS 人生四格',
    hint: '拍一组四格照',
    pos: [4.7, 0, 4.9],
    radius: 1.8,
    lines: ['📸 帘子后面的四格拍贴机还在调试灯光，下一阶段就能拍啦。'],
  },
  {
    id: 'npc-moon',
    label: '神秘店员 · 月月',
    hint: '打个招呼',
    pos: [-1.3, 0, -2.6],
    radius: 1.8,
    lines: [
      '🌙 欢迎光临月光咖啡馆！今天是 10.30，全场为 Aeri 庆生～',
      '🌙 听说她最喜欢黑色和秋天，所以这里的夜晚永远停在秋天。',
      '🌙 二楼的邮筒可以写信给 Giselle，记得上去看看哦。',
    ],
  },
  {
    id: 'npc-pup',
    label: '小狗店员 · 汪汪',
    hint: '打个招呼',
    pos: [1.3, 0, -2.6],
    radius: 1.8,
    lines: [
      '🐶 汪！Giselle 最喜欢小狗了，所以我被录取了！',
      '🐶 推荐一杯冰美式，配甜咸口的小蛋糕最好吃～',
      '🐶 屋顶可以看弯月，天气是“阴天但不下雨”的那种刚刚好。',
    ],
  },
  {
    id: 'photowall',
    label: 'RIKI 回忆照片墙',
    hint: '贴一张回忆照',
    pos: [-1.5, F2, -4.6],
    radius: 2.2,
    lines: ['🖼️ 墙上还有好多空相框，等你把四格照挂上来（第二阶段）。'],
  },
  {
    id: 'mailbox',
    label: '月光紫 POST',
    hint: 'Open When…',
    pos: [3.2, F2, -4.3],
    radius: 1.7,
    lines: ['💌 邮筒投信口还贴着封条：Open When Letters 第二阶段开放。'],
  },
  {
    id: 'moonseat',
    label: '赏月座位',
    hint: '坐下来看月亮',
    pos: [-3.0, RF, 1.4],
    radius: 1.8,
    lines: ['🌙 今晚的弯月刚刚好，像她眼角那枚小月亮。（坐下赏月动画在第三阶段打磨）'],
  },
  {
    id: 'wishtree',
    label: '弯月许愿树',
    hint: '挂一个小挂饰',
    pos: [WISH_TREE_POS[0], 0, WISH_TREE_POS[2] + 1.4],
    radius: 2.0,
    lines: ['✨ 许愿树的树枝在发光……第二阶段可以把你的 Q 版小猫挂上去。'],
  },
]
