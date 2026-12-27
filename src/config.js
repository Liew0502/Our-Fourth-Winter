// Copy individual settings to src/private.local.js to keep edits out of Git.
export const local = import.meta.glob('./private.local.js', { eager:true, import:'default' })['./private.local.js'] ?? {}

export const config = {
  recipient: 'Your Name',
  recipientZh: '你的名字',
  sender: 'Your Name',
  startDate: '2014-01-15',
  anniversaryDate: '2018-01-15',
  anniversaryNumber: null, // null calculates completed years
  title: 'Our {winter} Winter',
  titleZh: '我们的第{winterZh}个冬天',
  opening: 'Click to begin',
  openingZh: '点击开始',
  envelope: 'To {recipient}',
  envelopeZh: '致{recipientZh}',
  ending: 'A little world of our own,\nand a new chapter waiting beyond the snow.',
  endingZh: '小小的世界，属于我们。\n雪后，还有新的篇章等着我们。',
  wish: 'Happy {ordinal} Anniversary, {recipient}.',
  wishZh: '{recipientZh}，{years}周年快乐。',
  ...local.config
}

function dateOnly(value){
  const date = new Date(value+'T00:00:00Z')
  if(!Number.isFinite(+date) || date.toISOString().slice(0,10)!==value)
    throw Error('Use valid YYYY-MM-DD dates in config.js')
  return date
}
const start = dateOnly(config.startDate)
const end = dateOnly(config.anniversaryDate)
const days = (end-start)/86400000
const years = config.anniversaryNumber ?? (end.getUTCFullYear()-start.getUTCFullYear()
  - Number(config.anniversaryDate.slice(5)<config.startDate.slice(5)))
if(days<0 || !Number.isInteger(years) || years<0) throw Error('Check the anniversary dates and number')
const ending = new Intl.PluralRules('en',{type:'ordinal'}).select(years)
const ordinal = years+({one:'st',two:'nd',few:'rd'}[ending] ?? 'th')
const winter = ['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth'][years-1] ?? ordinal
const winterZh = '零一二三四五六七八九十'[years] ?? years
const fields = {...config,years,ordinal,winter,winterZh,days:days.toLocaleString('en-US')}
export const format = text => text.replace(/\{(\w+)\}/g,(token,key)=>fields[key] ?? token)
const longDate = locale => end.toLocaleDateString(locale,{dateStyle:'long',timeZone:'UTC'})
export const anniversary = {en:longDate('en-GB'),zh:longDate('zh-CN')}
const numeric = value => value.split('-').reverse().join('.')
export const dates = numeric(config.startDate)+' — '+numeric(config.anniversaryDate)
