"""Builds timeline.json — the single source of truth (beat grid, scenes, VO lines, SFX cues).
Times are authored in film bars/beats and converted to seconds here.
v2 — Music: Pixabay "Trap Instrumental Chill Sad" (u_yh83vu7h05), 86.00 BPM (fitted to the hats/claps,
5.5 ms residual), spliced on bar lines per MUSIC_EDIT below (music/prepare_music.py renders it).
HOOK = 2.25: the opening (question 6 beats + bridge 3 beats) occupies film bars 0-2.25; everything that
used to start at bar b now starts at b+2.25 (still on the music's bar lines). The scenes keep their old bar numbers through lib/core.tsx tb() (+HOOK)."""
import json
BPM=86.0012; B=60/BPM; BAR=4*B
MUSIC_BEAT0=0.0361          # music bar m starts at MUSIC_BEAT0 + m*BAR
HOOK=2.25   # 9 beats: question 6 beats + bridge 3 beats (~6.3 s)
def t(bar,beat=0.0): return round(bar*BAR+beat*B,3)
def o(bar,beat=0.0): return t(bar+HOOK,beat)   # old-numbered bars (content after the new hook)
# film bars <- music bars (same track, spliced on bar lines)
MUSIC_EDIT=[(0,5.75,2.25),(2.25,8,8),(10.25,16,10),(20.25,48,4),(24.25,40,8),(32.25,60,2.6)]
scenes=[
 ("s00_now",0,0,1.5,"Question: 你有多久，没好好享受当下了？ — three line-art vignettes, two beats each: snoozed alarm / takeaway gone cold / still working at 23:40"),
 ("s00_bridge",1.5,0,2.25,"我们总说：等以后吧。— three 以后 tags snap onto a phone, a ticket, a new dress on beats 0/1/2, push into the last"),
 ("s01_hook",2.25,0,4.25,"Grandma's wardrobe opens on a new coat with the tag still on; push in to the tag 二〇〇九 · ¥398"),
 ("s02_shoes",4.25,0,5.25,"Shoebox lid lifts off, tissue paper, a pair of leather shoes, tag 舍不得穿"),
 ("s03_bowls",5.25,0,6.25,"Glass cabinet, a stack of good bowls with gold rims, dust motes, tag 来客人用"),
 ("s04_perfume",6.25,0,7.25,"Perfume bottle, cap still sealed with ribbon, tag 没开封"),
 ("s05_note",7.25,0,8.25,"Close-up of the tag, grandma's handwriting writes itself: 留着，以后用"),
 ("s06_empty",8.25,0,9.25,"Empty room: the tag swings slower and stops; light dims; 以后 fades"),
 ("s07_mirror",9.25,0,10.25,"An oval mirror turns toward the viewer: ？"),
 ("s08_dress",10.25,0,11.25,"A dress on a hanger, tag 等瘦了 (808 drop)"),
 ("s09_place",11.25,0,12.25,"A train ticket over a map; route line draws to a pin; tag 等有空"),
 ("s10_gift",12.25,0,13.25,"A gift box addressed 给自己, tag 等以后"),
 ("s11_tagrain",13.25,0,14.25,"Tags rain down on each beat and pile up"),
 ("s12_eat_wear_use",14.25,0,16.25,"吃 / 穿 / 用 slam in on beats, 舍不得 seals"),
 ("s13_ledger",16.25,0,17.25,"Passbook digits roll up, then blow away"),
 ("s14_lifetag",17.25,0,20.25,"Giant tag 一生 · 无价 struck through, 廉价 seal; 最好的→以后 / 最差的→今天"),
 ("s15_path",20.25,0,22.25,"Drumless break: a thread of days toward 老了 snaps"),
 ("s16_curtain",22.25,0,24.25,"The curtain falls (落幕) over the tag; black"),
 ("s17_everyday",24.25,0,26.25,"808 returns: one line 一辈子 breaks into days 每一天; dawn"),
 ("s18_snip",26.25,0,27.25,"Scissors snip the dress tag; dress swings free"),
 ("s19_go",27.25,0,28.25,"Ticket stamped 出发"),
 ("s20_use",28.25,0,29.25,"Good bowls on today's table, perfume sprayed"),
 ("s21_calendar",29.25,0,30.25,"Calendar pages fly off on each beat → 今天"),
 ("s22_today",30.25,0,32.25,"New tag 今天: 就是你一直在等的那个以后"),
 ("s23_end",32.25,0,33.85,"End card 别等以后"),
]
# (id, bar, beat, slot_end_bar, slot_end_beat, text, delivery, caption)
RATE={"L06":20,"L14":0,"L17":0,"L18":-10,"L19":-10,"L27":0}
DEFAULT_RATE=10
lines=[
 ("Q1",0,0.1,1,1.55,"你有多久，没好好享受当下了？","轻声、真诚地发问，像在问一个朋友",False),
 ("B1",1,1.6,2,1.2,"我们总说：等以后吧。","自然、带一点自嘲",True),
 ("G1",2.25,0.25,3.25,0.6,"奶奶的衣柜里，挂着一件新大衣，","温柔，回忆的语气",True),
 ("G2",3.25,0.7,4.25,0,"吊牌，到现在都没剪。","平静，带一点心疼",True),
 ("L01",4.25,0.25,5.25,0,"舍不得穿的皮鞋，","温柔，回忆的语气",True),
 ("L02",5.25,0.2,6.25,0,"等来客人才用的好碗，","温柔，回忆的语气",True),
 ("L03",6.25,0.2,7.25,0,"还有一瓶，从没开过的香水。","温柔，略放慢",True),
 ("L04",7.25,0.25,8.25,0,"她总说：留着，以后用。","模仿老人的口吻，温和慈祥",False),
 ("L05",8.25,0.35,9.25,0,"可那个以后，她没等到。","低沉，停顿，惋惜",True),
 ("L06",9.25,0.2,10.25,0,"我们笑她太省。可我们自己呢？","先轻笑般，再转为认真的反问",True),
 ("L07",10.25,0.2,11.25,0,"等瘦了再穿的裙子，","自然，像跟朋友聊天",True),
 ("L08",11.25,0.2,12.25,0,"等有空再去的地方，","自然，像跟朋友聊天",True),
 ("L09",12.25,0.2,13.25,0,"等以后，再对自己好一点。","自然，略带自嘲",True),
 ("L10",14.25,0.1,14.25,2.0,"吃也舍不得吃，","有节奏感，坚定",False),
 ("L11",14.25,2.1,15.25,0,"穿也舍不得穿，","有节奏感，坚定",False),
 ("L12",15.25,0.1,16.25,0,"用也舍不得用。","有节奏感，坚定，收住",False),
 ("L13",16.25,0.2,17.25,0,"省下的，其实不是钱，","放慢，认真",True),
 ("L14",17.25,0.2,18.25,0,"而是自己廉价的一生。","一字一顿，沉重有力",False),
 ("L15",18.25,0.2,19.25,0,"最好的，都留给了以后；","平静地陈述",False),
 ("L16",19.25,0.2,20.25,0,"最差的，给了每一个今天。","平静地陈述，带一点心疼",False),
 ("L17",20.25,0.2,20.25,3.5,"可是，有的人，","很轻，放慢",True),
 ("L18",20.25,3.6,22.25,0,"连老了的机会都没有。","很轻，放慢，沉默感",True),
 ("L19",22.25,0.3,23.25,1.5,"生命，随时都可能落幕。","极轻，近乎耳语",True),
 ("L20",24.25,0.2,25.25,0,"所以，我们要过好的，","重新抬起来，温暖有力",True),
 ("L21",25.25,0.1,25.25,2.0,"不是一辈子，","温暖有力",False),
 ("L22",25.25,2.1,26.25,0,"而是每一天。","温暖，坚定，微笑感",False),
 ("L23",26.25,0.25,27.25,0,"喜欢的裙子，今天就穿。","轻快，明亮",True),
 ("L24",27.25,0.2,28.25,0,"想去的地方，这周就去。","轻快，明亮",True),
 ("L25",28.25,0.2,29.25,0,"好东西，今天就用。","轻快，明亮",True),
 ("L26",29.25,0.3,30.25,0,"别再等以后了。","温柔而肯定",True),
 ("L27",30.25,0.3,31.25,3.2,"因为今天，就是你一直在等的那个以后。","温柔，真诚，结尾放慢",False),
]
sfx=[
 ("buzz",0,0),("ping",0,2),("tick_soft",0,4),("sub_boom",1,2),("tag_tick",1,2),("tag_tick",1,3),("tag_tick",2,0),("whoosh",2,0.5),("door_creak",2.25,0.05),("light_swell",2.25,0.2),("tag_tick",3.25,0.7),("hit_soft",3.25,0.7),("box_lid",4.25,0),("paper",4.25,0.3),("glass",5.25,0),("glass_clink",5.25,2),("bottle",6.25,0),("pen",7.25,0.2),("tag_tick",8.25,0),("room_tone",8.25,0),("whoosh",9.25,0),("mirror",9.25,0.1),("tag_tick",10.25,0),("ticket",11.25,0),("ribbon",12.25,0),("tag_drop",13.25,0),("tag_drop",13.25,1),("tag_drop",13.25,2),("tag_drop",13.25,3),("slam",14.25,0),("slam",14.25,2),("slam",15.25,0),("type_roll",16.25,0),("tag_flip",17.25,0),("pen_strike",17.25,2.6),("stamp",17.25,3.4),("thread_snap",21.25,0),("curtain",22.25,2),("thud_low",23.25,0.5),("line_draw",24.25,0),("chime",25.25,2.1),("snip",26.25,0.5),("tag_drop",26.25,0.9),("stamp",27.25,1.5),("spray",28.25,2),("page",29.25,0),("page",29.25,1),("page",29.25,2),("page",29.25,3),("pen",30.25,0.2),("chime",32.25,0),("sub_boom",17.25,3.35),("rev_swell",23.25,0.4),("sub_boom",24.25,0),("sub_boom",10.25,0),
]
tl={
 "_doc":__doc__,"bpm":BPM,"beat_s":round(B,5),"bar_s":round(BAR,5),"fps":30,"width":1920,"height":1080,
 "hook_bars":HOOK,
 "music":{"file":"music_src_v2.mp3","title":"Trap Instrumental Chill Sad","artist":"u_yh83vu7h05","source":"Pixabay","license":"Pixabay Content License","beat0_s":MUSIC_BEAT0,
   "edit":[{"film_bar":f,"music_bar":m,"bars":n} for f,m,n in MUSIC_EDIT],
   "sections":[{"name":"hook_keys","from_bar":0,"to_bar":2.25},{"name":"half_808","from_bar":2.25,"to_bar":10.25},{"name":"full_808","from_bar":10.25,"to_bar":20.25},{"name":"breakdown","from_bar":20.25,"to_bar":24.25},{"name":"return","from_bar":24.25,"to_bar":32.25},{"name":"outro","from_bar":32.25,"to_bar":33.85}]},
 "duration_s":t(33.85),
 "scenes":[{"id":i,"start":t(a,b),"end":t(e),"start_bar":a,"subject":s} for i,a,b,e,s in scenes],
 "lines":[{"id":i,"start":t(a,b),"slot_end":t(c,d),"text":x,"delivery":dl,"caption":cap,"speech_rate":RATE.get(i,DEFAULT_RATE)} for i,a,b,c,d,x,dl,cap in lines],
 "sfx":[{"id":f"{k}_{n:02d}","kind":k,"t":t(a,b)} for n,(k,a,b) in enumerate(sfx)],
}
json.dump(tl,open('timeline.json','w'),ensure_ascii=False,indent=1)
for l in tl['lines']:
    slot=l['slot_end']-l['start']; n=len(l['text'].replace('，','').replace('。','').replace('：','').replace('？','').replace('；',''))
    print(l['id'],f"{l['start']:6.2f}",f"slot {slot:4.2f}s",n,'chars',f"{n/slot:4.1f} c/s",l['text'])
print('duration',tl['duration_s'])
