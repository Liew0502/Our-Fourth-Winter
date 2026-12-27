import { local } from './config.js'

const chapters = [
  {number:'01',en:'Our Beginning',zh:'第一章 — 故事的开始'},
  {number:'02',en:'Growing Together',zh:'第二章 — 一起成长'},
  {number:'03',en:'Little Adventures',zh:'第三章 — 生活中的小冒险'},
  {number:'04',en:'Our Future',zh:'第四章 — 我们的未来'}
]

const examples = [
  {
    id:'01', chapter:chapters[0],
    title:{en:'The Greenhouse',zh:'温室初遇'},
    description:{en:['We sheltered from a downpour among the orchids.'],zh:['那场大雨，让我们在兰花丛中躲了一会儿。']}
  },
  {
    id:'02', chapter:chapters[0],
    title:{en:'A Map in Blue Ink',zh:'蓝墨水地图'},
    description:{en:['We traced a route to the coast on the back of a postcard.'],zh:['我们在明信片背面画了一条通往海边的路线。']}
  },
  {
    id:'03', chapter:chapters[0],
    title:{en:'The Window Seat',zh:'靠窗的位置'},
    description:{en:['A sleepy cat joined us at the library window.'],zh:['图书馆的窗边，多了一只打瞌睡的小猫。']}
  },
  {
    id:'04', chapter:chapters[1],
    title:{en:'Basil on the Sill',zh:'窗台上的罗勒'},
    description:{en:['The first tiny leaves appeared this morning.'],zh:['今天早上，第一片小叶子冒了出来。']}
  },
  {
    id:'05', chapter:chapters[1],
    title:{en:'The Wonky Bowl',zh:'歪歪的小碗'},
    description:{en:['Our pottery lesson left us with the perfect bowl for keys.'],zh:['陶艺课上做的小碗，放钥匙刚刚好。']}
  },
  {
    id:'06', chapter:chapters[1],
    title:{en:'Learning to Waltz',zh:'学跳华尔兹'},
    description:{en:['We made room in the kitchen for three careful steps.'],zh:['我们在厨房腾出一块地方，小心翼翼地跳了三步。']}
  },
  {
    id:'07', chapter:chapters[2],
    title:{en:'The Last Ferry',zh:'末班渡轮'},
    description:{en:['The harbour turned silver just as we stepped aboard.'],zh:['登船时，港湾恰好泛起银光。']}
  },
  {
    id:'08', chapter:chapters[2],
    title:{en:'A Kite Called Comet',zh:'名叫彗星的风筝'},
    description:{en:['For a minute our kite flew higher than the lighthouse.'],zh:['有那么一分钟，我们的风筝飞得比灯塔还高。']}
  },
  {
    id:'09', chapter:chapters[2],
    title:{en:'A Trail of Lanterns',zh:'一路灯笼'},
    description:{en:['We followed lanterns through the old town to a puppet show.'],zh:['我们沿着古镇的灯笼走去，遇到了一场木偶戏。']}
  },
  {
    id:'10', chapter:chapters[3],
    title:{en:'The Reading Nook',zh:'读书角'},
    description:{en:['One day there will be a room with two armchairs and a wall of books.'],zh:['将来想有一间屋子，摆两把扶手椅，放满一整墙书。']}
  },
  {
    id:'11', chapter:chapters[3],
    title:{en:'An Orchard Plan',zh:'果园计划'},
    description:{en:['We picked out three kinds of apple trees for a garden we have yet to plant.'],zh:['花园还没开垦，我们已经选好了三种苹果树。']}
  },
  {
    id:'12', chapter:chapters[3],
    title:{en:'Under the Stars',zh:'星空之下'},
    description:{en:['We saved a spot on the map for a night beneath the northern lights.'],zh:['我们在地图上标好了一个地方，想在那里看一夜极光。']},
    closing:{en:'Save a seat beside you for me.',zh:'记得在你身边给我留个位置。'}
  }
]

export const memories = examples.map(entry=>({
  image:entry.id+'.jpg',
  date:{en:'',zh:''},
  ...entry,
  ...local.memories?.[entry.id],
  id:entry.id
}))
