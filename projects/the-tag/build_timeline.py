"""Builds timeline.json — the single source of truth (beat grid, scenes, VO lines, SFX cues).
Times are authored in film bars/beats and converted to seconds here.
Music: Pixabay "Sad Soul Hip Hop" (AlexGrohl), 70.0 BPM (fitted to the backbeat, 5 ms residual), film t=0 == music 6.860 s (music bar 2)."""
import json
BPM=70.0; B=60/BPM; BAR=4*B
MUSIC_OFFSET=0.003+8*B
def t(bar,beat=0.0): return round(bar*BAR+beat*B,3)
scenes=[
 ("s01_hook",0,0,2,"Dark wardrobe doors swing open, warm light spills, a new coat hangs inside with a gold tag swinging; 是新的 punches on the bar-1 downbeat; push in to the tag: 吊牌都还没剪"),
 ("s02_shoes",2,0,3,"Shoebox lid lifts off, tissue paper, a pair of leather shoes, tag 舍不得穿"),
 ("s03_bowls",3,0,4,"Glass cabinet, a stack of good bowls with blue rims, dust motes, tag 来客人再用"),
 ("s04_perfume",4,0,5,"Perfume bottle, cap still sealed with ribbon, tag 没开封"),
 ("s05_note",5,0,6,"Close-up of the tag, grandma's handwriting writes itself: 留着，以后用"),
 ("s06_empty",6,0,7,"Wide empty room: wardrobe, chair, window; the tag swings slower and stops; light dims; 以后 fades"),
 ("s07_mirror",7,0,8,"An oval mirror turns toward the viewer: 可我们自己呢？"),
 ("s08_dress",8,0,9,"A dress on a hanger, tag 等瘦了"),
 ("s09_place",9,0,10,"A train ticket over a map; route line draws to a pin; tag 等有空"),
 ("s10_gift",10,0,11,"A gift box addressed 给自己, tag 等以后"),
 ("s11_tagrain",11,0,12,"Tags rain down on each beat and pile up: 等发工资 / 等忙完这阵 / 等孩子大了 / 等退休 ..."),
 ("s12_eat_wear_use",12,0,14,"Three huge serif characters 吃 / 穿 / 用 slam in on beats, each with a line icon and a 舍不得 seal"),
 ("s13_ledger",14,0,15,"A savings passbook; digits roll up; 省下的 ≠ 钱 — digits dissolve"),
 ("s14_lifetag",15,0,18,"Giant tag 一生: price 无价 struck through in gold, red seal 廉价 slams; then 最好的→以后 / 最差的→今天"),
 ("s15_path",18,0,20,"A gold thread runs from 今天 into depth toward a far rocking chair 老了; it snaps halfway; the far end fades"),
 ("s16_curtain",20,0,22,"Stage curtain falls from the top (落幕) and closes to black; near silence"),
 ("s17_everyday",22,0,24,"From black a single line 一辈子 draws across; on 每一天 it breaks into day ticks; dawn warmth begins; repeated 每一天 typography"),
 ("s18_snip",24,0,25,"Scissors snip the dress tag; the tag falls; dress swings; 今天就穿"),
 ("s19_go",25,0,26,"The ticket gets a stamp 今天出发; route line runs"),
 ("s20_use",26,0,27,"Table set with the good bowls, steam rises; the perfume is sprayed (mist): 好东西今天就用"),
 ("s21_calendar",27,0,28,"Tear-off calendar pages fly off on every beat: 别再等以后了"),
 ("s22_today",28,0,30,"On cream paper a new tag writes 今天 in handwriting: 就是你一直在等的那个以后"),
 ("s23_end",30,0,31.6,"End card 别等以后 / 过好的不是一辈子，而是每一天"),
]
# (id, bar, beat, slot_end_bar, slot_end_beat, text, delivery, caption)
RATE={"L14":-12,"L18":-15,"L19":-15,"L27":-8}
lines=[
 ("H1",0,0.35,0,3.75,"最扎心的遗物，不是旧东西，","低沉、轻声、克制，像在讲一个秘密",True),
 ("H2",1,0,1,1.15,"是新的。","停顿后一字一顿，轻轻落下",False),
 ("H3",1,1.4,2,0,"吊牌，都还没剪。","平静，带一点哽咽",True),
 ("L01",2,0.25,3,0,"舍不得穿的皮鞋，","温柔，回忆的语气",True),
 ("L02",3,0.2,4,0,"等来客人才用的好碗，","温柔，回忆的语气",True),
 ("L03",4,0.2,5,0,"还有一瓶，从来没开过的香水。","温柔，略放慢",True),
 ("L04",5,0.25,6,0,"她总说：留着，以后用。","模仿老人的口吻，温和慈祥",False),
 ("L05",6,0.35,7,0,"可那个以后，她没等到。","低沉，停顿，惋惜",True),
 ("L06",7,0.2,8,0,"我们总笑她太省。可我们自己呢？","先轻笑般，再转为认真的反问",True),
 ("L07",8,0.2,9,0,"等瘦了再穿的裙子，","自然，像跟朋友聊天",True),
 ("L08",9,0.2,10,0,"等有空再去的地方，","自然，像跟朋友聊天",True),
 ("L09",10,0.2,11,0,"等以后，再对自己好一点。","自然，略带自嘲",True),
 ("L10",12,0.1,12,2.0,"吃也舍不得吃，","有节奏感，坚定",False),
 ("L11",12,2.1,13,0,"穿也舍不得穿，","有节奏感，坚定",False),
 ("L12",13,0.1,14,0,"用也舍不得用。","有节奏感，坚定，收住",False),
 ("L13",14,0.2,15,0,"省下的，其实不是钱，","放慢，认真",True),
 ("L14",15,0.2,16,0,"而是自己廉价的一生。","一字一顿，沉重有力",False),
 ("L15",16,0.2,17,0,"最好的，都留给了以后；","平静地陈述",False),
 ("L16",17,0.2,18,0,"最差的，给了每一个今天。","平静地陈述，带一点心疼",False),
 ("L17",18,0.2,18,3.2,"可是，有的人，","很轻，放慢",True),
 ("L18",18,3.3,20,0,"连老了的机会都没有。","很轻，放慢，沉默感",True),
 ("L19",20,0.3,21,1.5,"生命，随时都可能落幕。","极轻，近乎耳语",True),
 ("L20",22,0.2,23,0,"所以，我们要过好的，","重新抬起来，温暖有力",True),
 ("L21",23,0.1,23,2.0,"不是一辈子，","温暖有力",False),
 ("L22",23,2.1,24,0,"而是每一天。","温暖，坚定，微笑感",False),
 ("L23",24,0.25,25,0,"喜欢的裙子，今天就穿。","轻快，明亮",True),
 ("L24",25,0.2,26,0,"想去的地方，这周就去。","轻快，明亮",True),
 ("L25",26,0.2,27,0,"好东西，今天就用。","轻快，明亮",True),
 ("L26",27,0.3,28,0,"别再等以后了。","温柔而肯定",True),
 ("L27",28,0.3,29,3.2,"因为今天，就是你一直在等的那个以后。","温柔，真诚，结尾放慢",False),
]
sfx=[
 ("door_creak",0,0.1),("light_swell",0,0.4),("tag_tick",1,0),("hit_soft",1,0),("tag_tick",1,2),
 ("box_lid",2,0),("paper",2,0.3),("glass",3,0),("glass_clink",3,2),("bottle",4,0),("pen",5,0.2),
 ("tag_tick",6,0),("room_tone",6,0),("whoosh",7,0),("mirror",7,0.1),
 ("tag_tick",8,0),("ticket",9,0),("ribbon",10,0),
 ("tag_drop",11,0),("tag_drop",11,1),("tag_drop",11,2),("tag_drop",11,3),
 ("slam",12,0),("slam",12,2),("slam",13,0),("type_roll",14,0),
 ("tag_flip",15,0),("pen_strike",15,2.6),("stamp",15,3.4),
 ("thread_snap",19,0),("curtain",20,2),("thud_low",21,0.5),
 ("line_draw",22,0),("chime",23,2.1),("snip",24,0.5),("tag_drop",24,0.9),("stamp",25,1.5),("spray",26,2),
 ("page",27,0),("page",27,1),("page",27,2),("page",27,3),("pen",28,0.2),("chime",30,0),
]
tl={
 "_doc":__doc__,"bpm":BPM,"beat_s":round(B,5),"bar_s":round(BAR,5),"fps":30,"width":1920,"height":1080,
 "music":{"file":"music_src.mp3","title":"Sad Soul Hip Hop","artist":"AlexGrohl","source":"Pixabay","license":"Pixabay Content License","offset_s":round(MUSIC_OFFSET,3),
   "sections":[{"name":"hook_intro","from_bar":0,"to_bar":2},{"name":"light_groove","from_bar":2,"to_bar":6},{"name":"full_groove","from_bar":6,"to_bar":18},{"name":"breakdown","from_bar":18,"to_bar":22},{"name":"return","from_bar":22,"to_bar":30},{"name":"outro","from_bar":30,"to_bar":32}]},
 "duration_s":t(31.6),
 "scenes":[{"id":i,"start":t(a,b),"end":t(e),"start_bar":a,"subject":s} for i,a,b,e,s in scenes],
 "lines":[{"id":i,"start":t(a,b),"slot_end":t(c,d),"text":x,"delivery":dl,"caption":cap,**({"speech_rate":RATE[i]} if i in RATE else {})} for i,a,b,c,d,x,dl,cap in lines],
 "sfx":[{"id":f"{k}_{n:02d}","kind":k,"t":t(a,b)} for n,(k,a,b) in enumerate(sfx)],
}
json.dump(tl,open('timeline.json','w'),ensure_ascii=False,indent=1)
for l in tl['lines']:
    slot=l['slot_end']-l['start']; n=len(l['text'].replace('，','').replace('。','').replace('：','').replace('？','').replace('；',''))
    print(l['id'],f"{l['start']:6.2f}",f"slot {slot:4.2f}s",n,'chars',f"{n/slot:4.1f} c/s",l['text'])
print('duration',tl['duration_s'])
