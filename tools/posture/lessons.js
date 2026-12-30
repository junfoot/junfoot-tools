(() => {
'use strict';
const pub = (label,id) => [label,'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'];
const cc = (label,path) => ['Cleveland Clinic · '+label,'https://my.clevelandclinic.org/health/body/'+path];
const shoulderRefs = [pub('Neumann · 前锯肌 / Serratus',30737019),pub('Camargo · 斜方肌 / Trapezius',30797676)];
const squats = ['IJSPT · 深蹲力学 / Squat mechanics','https://ijspt.scholasticahq.com/article/94600-a-biomechanical-review-of-the-squat-exercise-implications-for-clinical-practice'];
const calf = ['NHS · 小腿拉伸 / Calf stretches','https://roh.nhs.uk/services-information/foot-and-ankle/calf-stretching'];
const ace = ['ACE · 鸟狗式 / Bird dog','https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/'];
const core = ['Mayo Clinic · 核心 / Core exercises','https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851'];
const acsm = ['ACSM · 抗阻训练 / Resistance training 2026','https://acsm.org/resistance-training-guidelines-update-2026/'];
const aerobic = ['WHO · 活动建议 / Activity guidelines','https://www.who.int/europe/news-room/fact-sheets/item/physical-activity/'];
const talk = ['CDC · 谈话测试 / Talk test','https://www.cdc.gov/physical-activity-basics/measuring/index.html'];
const adult = ['CDC · 成人活动 / Adult activity','https://www.cdc.gov/physical-activity-basics/guidelines/adults.html'];
const rest = ['Mayo Clinic · 负重与恢复 / Lifting and rest','https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842'];
const balancePractice = ['NHS · 平衡训练 / Balance exercises','https://www.nhs.uk/live-well/exercise/balance-exercises/'];
const flex = pub('Warneke · 拉伸共识 / Stretching consensus',40513717);
const posture = ['NHS · 工位换姿 / Desk breaks','https://www.tims.nhs.uk/wp-content/uploads/2024/07/TIMS-Management-of-Neck-Pain-May-2024.pdf#page=4'];
window.systems = [
{
 id:'neck',name:['头与颈椎','Head and neck'],
 anatomy:['七节颈椎托住头部。枕骨与上两节颈椎让头能轻点和转向，深层颈屈肌和颈后肌群共同控制头的位置。','Seven cervical vertebrae support the head. The skull and upper two vertebrae allow nodding and turning. Deep neck flexors and the muscles at the back of the neck coordinate head position.'],
 mechanism:['平视收下巴时，上段颈椎轻屈，下段相对伸展。头向后平移一点，视线仍能留在屏幕上。低头看手机时，视线会随着头一起向下。','A small chin glide combines upper neck flexion with relative extension lower down. Your head travels back while your gaze stays level. Looking down at a phone changes both head position and gaze.'],
 experiment:['坐稳，找一个与眼睛等高的字。轻轻点头一次，再看着那个字把下巴水平后移一点。用手指在下巴前方做参照，不用手推。','Sit comfortably and pick a letter at eye level. Nod once, then look at the letter and draw the chin straight back a little. Hold a finger in front of your chin as a reference without pushing.'],
 watch:['保持呼吸，下颌放松。练琴或办公后可以短暂换姿，出现头晕、放射痛或手麻就停。','Breathe and relax your jaw. Change position after desk work or music practice. Stop for dizziness, radiating pain or tingling in the hand.'],
 ids:['chin','rotate','W'], refs:[pub('Ordway · 颈椎分节运动 / Cervical motion',10025018),posture]
},
{
 id:'scap',name:['肩胛与胸廓','Scapula and rib cage'],
 anatomy:['肩胛骨沿肋骨表面滑动，通过锁骨与躯干相连。前锯肌从肋骨连到肩胛骨内缘，斜方肌的上、中、下束牵拉方向各异。','The shoulder blade glides over the ribs and connects to the trunk through the collarbone. Serratus anterior runs from the ribs to the inner edge of the blade. The three parts of trapezius pull in different directions.'],
 mechanism:['抬臂时，前锯肌与斜方肌协同让肩胛骨上回旋，关节盂朝上，肩胛骨也会后倾。划船时，中束更直接地参与肩胛后收。','As you reach up, serratus and trapezius rotate the shoulder blade upward, turning the socket up. The blade also tilts back. When you row, middle trapezius helps draw the blade toward the spine.'],
 experiment:['先做两次直臂推墙，感受两块肩胛骨分开。再做两次前臂滑墙，感受肩胛骨下角向外上方移动。最后做 W 形后收，比较三个方向。','Try two straight-arm wall presses and feel the blades spread apart. Slide your forearms up the wall twice and notice the lower tips moving out and up. Compare both motions with a W squeeze.'],
 watch:['卧推有凳面支撑，可适度后收。过头举臂要允许肩胛转动。图示用于辨认方向，不能测量你肩部实际承受的负荷。','A bench supports the upper back and may suit gentle retraction. Allow the blades to rotate overhead. The illustration shows movement directions and cannot measure the actual load on your shoulder.'],
 ids:['push','wall','W','bandrow','press','bench'],refs:[...shoulderRefs,pub('Noteboom · 卧推 / Bench press',38974522)]
},
{
 id:'shoulder',name:['肩关节与肩袖','Shoulder and rotator cuff'],
 anatomy:['肱骨头嵌在肩胛骨较浅的关节盂里。冈上肌、冈下肌、小圆肌、肩胛下肌组成肩袖，帮助肱骨头在抬臂和旋转时保持稳定。','The upper arm has a rounded head that fits a shallow socket on the shoulder blade. Supraspinatus, infraspinatus, teres minor and subscapularis form the rotator cuff and help steady the joint as the arm moves.'],
 mechanism:['屈肘外旋时，冈下肌和小圆肌转动肱骨。肘贴近躯干、前臂像门把手一样摆开，手就能显示上臂转过的角度。推举还需要三角肌抬起上臂。','Infraspinatus and teres minor turn the upper arm outward. With the elbow by your side, the forearm swings out and makes that rotation visible. An overhead press also calls on deltoid to raise the arm.'],
 experiment:['手肘弯成直角，肘与身体间轻夹一块毛巾，手腕保持平直向外打开。再单独翻转手掌，比较手的位置和前臂的朝向。','Bend the elbow to a right angle, hold a towel lightly against your side and sweep the forearm outward with a straight wrist. Now turn only the palm up and down. Compare hand position and forearm orientation.'],
 watch:['肩前或肩顶有夹痛就停止。左右差异和一次抬臂的表现都不能单独用来判断肩袖损伤。','Stop if the front or top of the shoulder pinches. Side differences or a single reach cannot identify a cuff injury.'],
 ids:['cuff','reach','press','pulldown','chestStretch','latStretch'],refs:[cc('肩袖 / Rotator cuff','rotator-cuff'),['Leeds NHS · 肩部活动 / Shoulder movement','https://www.leedsth.nhs.uk/patients/resources/shoulder-exercises/']]
},
{
 id:'arm',name:['肘、前臂与手腕','Elbow, forearm and wrist'],
 anatomy:['肱骨与尺骨、桡骨在肘部相接。肱二头肌帮助屈肘和前臂旋后，肱三头肌伸肘。前臂多条肌腱越过腕关节，连接手与手指。','The humerus meets the ulna and radius at the elbow. Biceps helps bend the elbow and turn the palm up. Triceps straightens it. Several forearm tendons cross the wrist to reach the hand and fingers.'],
 mechanism:['重量相同，重力作用线离肘轴越远，肘部需要抵抗的外力矩越大。握持时，前臂肌群也在稳定手腕，让力通过手掌传到前臂。','With the same weight, gravity creates a larger turning effect as its line of action moves farther from the elbow axis. Forearm muscles also steady the wrist as force passes from palm to forearm.'],
 experiment:['站稳，上臂贴身，握一只空塑料瓶。先让手臂自然下垂，再把前臂抬到水平，比较肘前侧的用力。只移动前臂，手腕尽量保持自然。','Stand with your upper arm at your side and hold an empty plastic bottle. Let the arm hang, then lift the forearm to horizontal. Notice the effort near the elbow while keeping the wrist comfortably aligned.'],
 watch:['推类动作让负荷落在掌根附近，避免靠大幅折腕支撑。出现手指麻木、刺痛或握力突然下降时停止。','In presses, keep the load near the heel of the hand and avoid letting the wrist fold far back. Stop for numbness, tingling or sudden loss of grip strength.'],
 ids:['wallpushup','pushup','bench','row','carry'],refs:[cc('肘 / Elbow','elbow-joint'),cc('腕手 / Hand and wrist','25060-anatomy-of-the-hand-and-wrist')]
},
{
 id:'spine',name:['脊柱与躯干','Spine and trunk'],
 anatomy:['胸椎连接肋骨，腰椎向下连接骶骨和骨盆。腹斜肌、腹横肌、竖脊肌等从不同方向围住躯干，既能带动运动，也能抵抗外力。','Thoracic vertebrae meet the ribs. The lumbar spine connects to the sacrum and pelvis below. The obliques, transversus abdominis and spinal extensors can move the trunk or resist an outside force.'],
 mechanism:['猫牛式主动屈伸脊柱。鸟狗式则要在手脚移动时减少躯干跟着旋转。做抗旋转推举时，双手离胸口越远，侧向拉力对躯干的转动作用通常越大。','In cat–cow the spine bends and extends. In bird dog the trunk resists turning as the limbs move. During a Pallof press a sideways pull generally has more leverage as the hands move farther from the chest.'],
 experiment:['四点跪姿轻做两次猫牛式。回到舒适中间位，右脚沿地面向后滑，再试着把脚抬离地面一点，比较哪种更容易保持裤腰平稳。','On hands and knees, try two gentle cat–cows. Return to a comfortable midpoint. Slide your right foot back on the floor, then lift it slightly and compare how steady your waistband stays.'],
 watch:['手腕或膝盖不适可以改为仰卧死虫式。若保持姿势需要一直屏气，缩短伸出的距离，先恢复平稳呼吸。','Try a supine dead bug if kneeling or hand support feels uncomfortable. If you have to hold your breath, shorten the reach and restore easy breathing.'],
 ids:['cat','rotate','bird','deadbug','pallof','carry'],refs:[ace,core]
},
{
 id:'hip',name:['髋关节与骨盆','Hip and pelvis'],
 anatomy:['股骨头在骨盆的髋臼内转动。臀大肌帮助伸髋，臀中肌在单腿支撑时稳住骨盆。多数腘绳肌从坐骨起，跨过髋与膝两个关节。','The femoral head turns in a socket in the pelvis. Gluteus maximus extends the hip and gluteus medius helps steady the pelvis in single-leg stance. Most hamstrings run from the sitting bone across both hip and knee.'],
 mechanism:['髋铰链时臀部后移，躯干从髋部前倾。膝盖较直时，跨双关节的腘绳肌通常拉得更长。相同重量离身体越远，通常越需要伸髋肌抵抗前倾。','In a hip hinge the hips travel back and the trunk tips forward at the hips. Straighter knees usually lengthen the two-joint hamstrings more. A load held farther forward generally asks more of the hip extensors.'],
 experiment:['扶稳桌面，空手做小幅髋铰链。保持前倾角度，膝稍微多弯一点，再回到微屈。比较大腿后侧的牵拉感，观察膝角如何改变同一动作。','Hold a stable counter for a small unloaded hinge. Keep a similar trunk angle and bend the knees a little more, then return to a soft bend. Compare the tension in the backs of the thighs.'],
 watch:['不必追求摸地。若出现麻、刺或电击感，立刻停止。单凭牵拉感不能把限制归因于某一块肌肉。','There is no need to reach the floor. Stop for tingling, numbness or electric sensations. A stretch sensation alone cannot identify the limiting tissue.'],
 ids:['hinge','rdl','bridge','flexor','ham','side','lunge'],refs:[cc('腘绳肌 / Hamstrings','21904-hamstring-muscles'),squats,core]
},
{
 id:'knee',name:['膝关节与伸膝肌','Knee and quadriceps'],
 anatomy:['股骨、胫骨和髌骨组成膝关节的主要骨性结构。股四头肌通过髌骨和髌腱把力量传到胫骨。四个头里，股直肌还跨过髋关节。','The femur, tibia and kneecap form the main bony structures of the knee. The quadriceps transmit force through the kneecap and patellar tendon to the shin. One head, rectus femoris, also crosses the hip.'],
 mechanism:['慢慢坐下时，膝盖在弯，股四头肌却仍在主动用力，边拉长边控制下降。起身时肌肉缩短帮助伸膝。小腿前倾和躯干前倾的组合会改变髋膝负荷分配。','During a slow descent the knees bend while the quadriceps work as they lengthen to brake the movement. Rising requires them to shorten and extend the knee. Shin and trunk angles together influence how the hips and knees share the load.'],
 experiment:['用靠墙的稳固椅子，双脚位置固定。先以平常速度坐下，再用约三秒坐下，各做两次。留意接触椅面前最后一小段能否平稳减速。','Use a sturdy chair against a wall and keep the feet in place. Sit down twice at your usual pace, then twice over about three seconds. Notice how smoothly you can slow down just before touching the seat.'],
 watch:['用扶手或较高椅面降低难度。膝盖能否超过脚尖受身体比例、深度和站距影响，不能单凭这一点判定动作好坏。','Use armrests or a higher seat to reduce the demand. Knee travel past the toes depends on body proportions, depth and stance. It is a poor stand-alone test of technique.'],
 ids:['sitstand','squat','goblet','splitSquat','speedStand'],refs:[squats,cc('股四头肌 / Quads','22816-quad-muscles'),cc('髌骨 / Patella','25038-patella')]
},
{
 id:'ankle',name:['踝关节与足部','Ankle and foot'],
 anatomy:['胫骨、腓骨的下端围成踝穴，距骨嵌在其中。腓肠肌跨过膝和踝，比目鱼肌只跨踝，两者经跟腱连接跟骨。胫骨前肌能抬起前脚掌。','The lower tibia and fibula form a socket around the talus. Gastrocnemius crosses the knee and ankle, soleus only the ankle. Both connect to the heel through the Achilles tendon. Tibialis anterior lifts the forefoot.'],
 mechanism:['抬前脚掌时足部向小腿靠近，膝触墙时小腿向固定的脚靠近，两者都是踝背屈。提踵的方向相反，小腿后侧肌群收缩，让脚跟离地。','A toe raise brings the foot toward the shin. In a knee-to-wall rock the shin moves over a planted foot. Both involve dorsiflexion. A heel raise reverses the direction as calf muscles lift the heel.'],
 experiment:['扶墙，后脚跟着地。先伸直后膝，轻轻前移到小腿有牵拉感。再把后膝微屈，维持脚跟着地，比较感觉。屈膝会减小腓肠肌在膝处的张力。','Hold a wall with the back heel down. With the rear knee straight, shift forward to a mild stretch. Then soften that knee and compare. Bending the knee takes some tension off gastrocnemius at the knee.'],
 watch:['两种膝位都不能完全隔离某块肌肉。踝前夹痛时不要继续向墙压。复测时统一鞋、脚朝向、脚跟位置和测距方法。','Neither knee position fully isolates a muscle. Stop pressing forward if the front of the ankle pinches. Retest with the same shoes, foot angle, heel position and measuring method.'],
 ids:['ankle','toes','calfraise','calf','kneeCalf','squat'],refs:[cc('小腿 / Calf','21662-calf-muscle'),calf,pub('踝背屈测量 / Lunge test',23997389)]
},
{
 id:'cardio',name:['心、肺与工作肌','Heart, lungs and working muscles'],
 anatomy:['膈肌收缩帮助吸气。氧气通过肺泡进入血液，红细胞携氧，心脏把血液泵向肌肉。肌细胞利用氧气供能，二氧化碳经血液送回肺部呼出。','The diaphragm contracts to draw air in. Oxygen passes from the air sacs into the blood, red cells carry it, and the heart pumps it to muscles. Muscle cells use oxygen to produce energy. Carbon dioxide returns to the lungs for exhalation.'],
 mechanism:['速度上升时，工作肌的能量需求增加。呼吸和循环加快，说完一句话开始需要更多换气。同一速度对不同人的相对强度可能很不一样。','As pace rises, active muscles need more energy. Breathing and circulation increase, and a sentence starts to take more breaths. The same pace can feel quite different to two people.'],
 experiment:['在平地轻松走两分钟，再略微加快一两分钟。两次都说同一句完整的话，比较换气频率。中等强度通常还能交谈，但唱歌会有点困难。','Walk easily on level ground for two minutes, then a little faster for a minute or two. Say the same sentence at both speeds and compare your breaths. Moderate effort usually lets you talk but makes singing difficult.'],
 watch:['在陆地使用谈话测试。游泳时专心呼吸和水中安全。胸痛、异常气短或濒临晕厥时立即停止并寻求紧急医疗帮助。','Use the talk test on land. In water, focus on safe breathing and swimming. Stop and seek emergency help for chest pain, unusual shortness of breath or feeling close to fainting.'],
 ids:['walk','march','bike','swim'],refs:[['NIH · 肺与氧交换 / Gas exchange','https://www.nhlbi.nih.gov/health/lungs'],talk,['AHA · 警示症状 / Warning signs','https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack']]
},
{
 id:'balance',name:['平衡与感觉反馈','Balance and sensory feedback'],
 anatomy:['眼睛提供周围环境的参照，内耳前庭感受头部运动和方向，肌肉、关节及足底感觉提供身体位置与压力信息。大脑把这些信息整合起来。','Vision provides spatial landmarks. The vestibular system in the inner ear senses head motion and orientation. Sensors in muscles, joints and the soles of the feet report position and pressure. The brain combines these signals.'],
 mechanism:['双脚分开时支撑面较宽。把重量移到一侧后，踝部肌群微调身体位置，支撑侧的髋外展肌帮助保持骨盆水平。小幅摇摆很常见。','Standing with the feet apart gives you a wide base. As weight shifts to one side, ankle muscles make small adjustments and hip abductors on the standing side help keep the pelvis level. Small amounts of sway are common.'],
 experiment:['睁眼、扶稳固定台面，先双脚平行站立，再把一脚向前挪半个脚长。保持视线向前，比较两种站姿下手指需要多少支撑。换脚重复。','Keep your eyes open and hold a fixed counter. Start with feet level, then place one foot half a foot-length ahead. Look forward and compare how much help you need from your hands. Switch feet.'],
 watch:['周围留出空间，地面保持干燥。刚开始练时始终保留支撑，不要同时闭眼、撤手或站上软垫。若有眩晕或反复跌倒，应先接受专业评估。','Clear the area and use a dry floor. Keep support available while learning and avoid combining closed eyes, no hand support and an unstable surface. Seek assessment first for vertigo or repeated falls.'],
 ids:['balance','side','lunge','march','sitstand'],refs:[['NIH · 平衡感知 / Balance systems','https://www.nidcd.nih.gov/health/balance-disorders'],balancePractice]
}
];
window.courses = [
{
 id:'strength',name:['力量与增肌','Strength and muscle growth'],
 goal:['想把同一个动作做得更重，优先练这个动作。想让目标肌群增长，选能稳定重复、逐步加量的动作。两种目标可以放在同一周。','To lift more in a particular movement, practise that movement. To grow a muscle, choose exercises you can repeat reliably and progress. Both goals can fit in one week.'],
 how:['阻力在关节外产生力矩，肌肉通过肌腱拉动骨骼来克服它。力量训练可逐步偏向较高负荷，增肌更要看每周完成的有效训练量。热身用轻负荷排练路径，再逐级加重。','Resistance creates a turning force at a joint. Muscles pull on bones through tendons to oppose it. Strength work can gradually favour heavier loads. Muscle growth also depends on weekly training volume. Rehearse the path with light loads and build up.'],
 example:['例如，熟悉弹力带划船后可先轻松排练，再试两组，每组 8–10 次。结束时感觉还能稳定做约 2 次，称为保留 2 次余力。拉肘时上臂后移、肩胛靠近，放回时控制回弹。休息到能稳定重复。','For example, once familiar with band rows, rehearse a few easy reps before trying two sets of 8–10. Having two reps in reserve means feeling able to do about two more with good control. Draw your elbows back, let the blades come closer and control the return. Rest long enough to repeat with control.'],
 progress:['例如两组分别做了 10 次和 8 次，先维持阻力，关注后几次的控制。若多次练习都能稳定达到目标上限且仍有余力，可考虑小幅增加阻力。保持幅度和器械一致。','For example, after sets of 10 and 8, keep the resistance and focus on good control near the end. If you repeatedly reach the upper target with good form and effort to spare, consider a small resistance increase. Keep the range and equipment consistent.'],
 trap:['图谱显示某块肌肉参与动作，可能只是维持姿势。热身、牵拉和正式训练组的作用不同。初学阶段无需每组练到力竭。','A highlighted muscle may simply steady the body. Warm-ups, stretches and work sets serve different purposes. Beginners can progress without taking every set to failure.'],
 ids:['goblet','rdl','bench','press','pulldown','bandrow','row','pushup','splitSquat','calfraise','wallpushup','toes'],refs:[acsm,aerobic,['Sports Medicine · 高效抗阻训练 / Strength programme design','https://link.springer.com/article/10.1007/s40279-021-01490-1']],
 quiz:{q:['划船设定为两组各 8–10 次。第一组 10 次，第二组 8 次已很吃力，下次如何安排？','Your row target is two sets of 8–10. You did 10, then a hard 8. What is a reasonable next step?'],
 options:[['立刻换更强的带子','Use a stronger band immediately'],['维持阻力，先提高第二组质量','Keep resistance and improve set two'],['缩短幅度凑足次数','Cut the range to reach ten']],
 correct:1,why:['在同样幅度下逐步增加稳定次数，才能判断原有负荷是否已适应。','More controlled reps at the same range make it easier to tell when you are ready for more resistance.']}
},
{
 id:'stretch',name:['柔韧与拉伸','Flexibility and stretching'],
 goal:['需要更大活动范围，或想在训练后舒展时选这门课。先说清楚想改善的动作，例如脚跟贴地蹲下，或手臂舒适上举。','Choose this course for a specific range goal or an optional stretch after training. Name the task first, such as keeping heels down in a squat or reaching overhead comfortably.'],
 how:['伸展一个关节会改变跨过它的肌肉长度。活动范围还受关节结构和牵拉耐受影响。先轻松走动，再缓慢进入温和牵拉，保持呼吸，平稳退出。','Moving a joint changes the length of muscles crossing it. Joint shape and tolerance of stretch also influence range. Warm up with easy movement, ease into a mild stretch, breathe and come out slowly.'],
 example:['下肢训练后想舒展，可扶墙伸直后膝，每侧约 25 秒。再试后膝微屈的版本，感受腓肠肌与比目鱼肌的差别。只选一种也可以，最后走几步。','After lower-body work, try a straight-knee wall stretch for about 25 seconds per side. Compare it with a bent-knee version to explore the two calf muscles. One variation is enough if preferred. Walk a few steps afterwards.'],
 progress:['隔一段时间在相同条件下重做原动作，观察舒适范围。若想把新角度用起来，加入缓慢主动运动或该范围内的轻阻力练习。','Revisit the original movement under similar conditions. Notice the comfortable range and practise slow active movements or light resistance within it.'],
 trap:['最大力量或爆发训练前，优先进行动态准备与专项排练。若需要短时静态拉伸，之后再做动态准备。练后拉伸可选，单靠它未必能减轻次日酸痛。','Before maximal or explosive efforts, prioritise dynamic preparation and rehearsal. Follow any brief static stretches with movement. Post-workout stretching is optional and may do little for next-day soreness.'],
 ids:['calf','kneeCalf','ham','flexor','chestStretch','latStretch'],refs:[flex,calf,pub('Zhang · 练后恢复 / Recovery',41103301),pub('Ingram · 活动范围机制 / Range mechanisms',40180774)],
 quiz:{q:['小腿拉伸时为什么要试不同膝角？','Why try different knee angles during a calf stretch?'],
 options:[['屈膝能完全隔离比目鱼肌','A bent knee fully isolates soleus'],['屈膝会让两块肌肉都更长','Bending lengthens both muscles'],['腓肠肌跨过膝，比目鱼肌只跨踝','Only gastrocnemius crosses the knee']],
 correct:2,why:['屈膝会改变腓肠肌在膝部的长度。两种姿势都可能牵拉到比目鱼肌，牵拉重点有所变化。','Knee flexion changes gastrocnemius length at the knee. Both positions can stretch soleus, with a different emphasis.']}
},
{
 id:'mobility',name:['主动活动度','Active mobility'],
 goal:['想用自己的力量进入一个位置，例如手臂举高时仍能舒适呼吸，或下蹲时让小腿顺畅前移。用于练前准备，也能单独练习。','Build the range you can reach under your own control, such as lifting your arms while breathing easily or letting the shins travel forward in a squat. Use it before training or on its own.'],
 how:['先试目标动作，再选一个可能相关的关节方向，最后重做原动作。脚掌固定时让小腿前移和主动抬脚都涉及背屈，但承重条件不同。','Check the task, explore one relevant joint motion and repeat the original task. A shin moving over a planted foot and a forefoot lifting off the ground both involve dorsiflexion under different loading conditions.'],
 example:['轻松走动后徒手蹲 3 次。如果脚跟容易抬起且没有疼痛，试膝触墙每侧 5 次，再以相同速度、站距和鞋子蹲 3 次。比较同样深度下的脚底支撑。','After easy walking, try three squats. If your heels lift early without pain, do five knee-to-wall rocks per side. Repeat three squats with the same shoes, stance and pace. Compare foot contact at the same depth.'],
 progress:['若有改善，试着把这个范围带到轻负荷动作里。若没变化，先减小深度或增加支撑。长期比较热身前的表现，避免把一次热身效果当成永久变化。','If the movement improves, try the same range under light load. Otherwise reduce depth or add support. Compare pre-warm-up performance over weeks to separate lasting change from a brief warm-up effect.'],
 trap:['脚跟离地可能和站距、重心、身体比例或速度有关。单次观察不能诊断关节僵硬。踝前夹痛时停止向前压。','Heel lift can reflect stance, balance, proportions or speed. A single trial cannot diagnose joint stiffness. Stop pushing forward if the front of the ankle pinches.'],
 ids:['squat','ankle','reach','wall','rotate','lunge','hinge','cat'],refs:[squats,pub('负重背屈测量 / Ankle lunge test',23997389),pub('Alizadeh · 抗阻与活动范围 / Resistance and range',36622555)],
 quiz:{q:['徒手深蹲稳定，加重后才失控，优先怎么处理？','Your squat is steady without a load but loses control under weight. What comes first?'],
 options:[['减重、休息，检查同样幅度下的控制','Reduce load, rest and reassess control'],['直接认定踝部僵硬','Assume ankle stiffness'],['脚跟越高说明深度越好','Aim for greater heel lift']],
 correct:0,why:['重量是这次发生变化的条件。先调整负荷和疲劳，再判断是否还需要额外活动度练习。','Load is the condition that changed. Address load and fatigue before deciding whether extra mobility work is useful.']}
},
{
 id:'control',name:['稳定与动作控制','Stability and control'],
 goal:['一个位置能到达，手脚移动或速度变化时却很难稳住。先用轻负荷练清楚哪里要动、哪里要控制。','Use this when you can reach a position but lose it with limb movement or a change of pace. Start light and decide what should move and what should stay relatively steady.'],
 how:['手脚离躯干越远，重力通常越有机会把身体带离原位。缩短力臂、增加支撑或减小阻力，都可以让腹肌、背肌与髋部肌群更容易协调。','Reaching farther from the trunk often gives gravity more leverage. A shorter reach, extra support or less resistance can make coordination easier for the abdominal, back and hip muscles.'],
 example:['四点跪姿，先单腿向后滑，再抬离地面，最后加上对侧手向前伸。每侧慢做 3 次，在能呼吸、骨盆较稳的难度停留。手腕不适可改仰卧死虫式。','On hands and knees, slide one leg back, lift it slightly, then add the opposite arm. Try three slow reps per side at a level that allows steady breathing and a quiet pelvis. Use a dead bug if your wrists dislike kneeling support.'],
 progress:['连续几次都能平稳伸回后，只增加一个变量，例如手再向前伸一点或停留一秒。若躯干明显旋转，先回到上一级。','Once you can reach and return smoothly several times, change one variable. Reach a little farther or pause for a second. Go back a step if the trunk starts turning noticeably.'],
 trap:['屏气、全身绷紧和追求腿抬得很高都会改变任务。留意能否平稳收回、自由呼吸。','Breath-holding, bracing everything and chasing leg height change the task. Notice whether you can return with control and keep breathing freely.'],
 ids:['bird','deadbug','pallof','bridge','push','cuff','carry'],refs:[ace,core],
 quiz:{q:['做鸟狗式时骨盆随抬腿翻转，怎样降低难度？','The pelvis rolls when you lift a leg in bird dog. How can you scale down?'],
 options:[['同时伸得更远','Reach farther with both limbs'],['让脚尖贴地向后滑','Slide the toes back along the floor'],['用力憋气撑住','Hold your breath hard']],
 correct:1,why:['脚尖接触地面可以增加支撑，同时保留髋部伸展和稳定骨盆的任务。','Toe contact adds support while you still practise hip extension and pelvic control.']}
},
{
 id:'posture',name:['体态与日常活动','Posture and daily movement'],
 goal:['伏案、阅读或练琴后感觉僵硬时，用几分钟改变颈部、肩带和胸廓的工作方式。长期目标是更舒服地切换姿势。','After desk work, reading or playing an instrument, spend a few minutes changing how the neck, shoulder girdle and rib cage work. Aim to move comfortably between positions.'],
 how:['看屏幕时颈肌维持视线，手臂前伸时肩胛骨会随胸廓调整。交替练习转体、上举和肩胛前伸后收，再穿插站立走动。','Neck muscles maintain your line of sight and the shoulder blades adapt as your arms reach forward. Alternate trunk turns, reaches and shoulder blade movements with standing and walking.'],
 example:['放下吉他或离开键盘。先走约一分钟，平视收下巴 4 次，抱肩转体每侧 3 次，前臂滑墙 5 次。回到座位调整屏幕或谱架高度，比较肩颈感受。','Put down the guitar or step away from the keyboard. Walk for about a minute, do four chin glides, three trunk turns per side and five wall slides. Adjust your screen or music stand and compare how your shoulders and neck feel.'],
 progress:['给长时间工作安排几个自然停顿。观察哪种姿势容易维持，什么时候需要换姿。若目标还包括增加背部肌肉量，另外安排渐进负荷的划船或下拉。','Build movement into natural pauses in your day. Notice which positions are comfortable and when you want to move. If back muscle growth also matters, schedule progressive rows or pulldowns separately.'],
 trap:['一张侧面照无法确认哪块肌肉短或弱。一直用力夹背压肩会妨碍自由上举。出现持续疼痛、手麻或无力时，停止相关动作并寻求评估。','A side photo cannot identify a short or weak muscle. Constantly pinning the shoulders down and back can restrict reaching. Stop and seek assessment for persistent pain, numbness or weakness.'],
 ids:['chin','rotate','wall','W','push','reach','walk','bandrow'],refs:[posture,pub('Warneke · 脊柱姿势 / Spinal posture',38834878),...shoulderRefs],
 quiz:{q:['练琴后抬手拿高处的书，肩胛骨该怎样配合？','When reaching for a book on a high shelf after practice, what should the shoulder blades do?'],
 options:[['允许贴着胸廓向上转动','Allow upward rotation over the ribs'],['全程用力后夹','Squeeze back as hard as possible'],['全程用力向下压','Force them down throughout']],
 correct:0,why:['举臂需要上臂和肩胛协同。坐着划船时的后收口令不适合套到所有任务。','Arm elevation relies on coordinated motion of the upper arm and shoulder blade. A rowing cue does not transfer to every task.']}
},
{
 id:'cardio',name:['心肺耐力','Aerobic endurance'],
 goal:['想爬楼、步行或游泳更持久时，选择可以规律重复的大肌群运动。按场地、偏好与关节耐受选择快走、单车或游泳。','To sustain walking, stair climbing or swimming, choose rhythmic activities that use large muscles. Match walking, cycling or swimming to your setting, preferences and joint comfort.'],
 how:['工作肌需要氧气，肺负责气体交换，循环系统负责运输。中等强度时通常能说话但不易唱歌。一般健康成人的每周有氧活动目标可选 150–300 分钟中等强度，或 75–150 分钟较高强度，或等量组合。刚开始可以更少。','Working muscles need oxygen. The lungs exchange gases and circulation transports them. At moderate effort you can usually talk but singing is difficult. Healthy adults can gradually work toward 150–300 moderate or 75–150 vigorous minutes a week, or an equivalent mix. Smaller amounts are a useful start.'],
 example:['例如平路走 20 分钟，前 5 分钟由慢到快，中间 10 分钟走到能说话、唱歌费力的速度，最后 5 分钟逐渐放慢。刚开始时可缩短中间一段。','For example, walk on level ground for 20 minutes. Increase your pace gradually for five minutes, walk briskly for ten at a pace that allows talking but makes singing difficult, then slow down for five. Shorten the middle segment as needed.'],
 progress:['同一路线、相近天气下，比较相同主观用力时能走多远。先逐步延长可持续的时间，再考虑加快速度。力量训练与有氧可以分开安排。','On a similar route in comparable weather, compare distance at the same effort. Build sustainable duration before increasing pace. You can schedule strength work and aerobic activity separately.'],
 trap:['出汗量受气温影响，不能单独判定强度。游泳时避免做谈话测试。出现胸痛、异常气短或濒临晕厥时立即停止并寻求紧急帮助。','Sweating depends on temperature and cannot determine intensity alone. Avoid testing speech while swimming. Stop and seek emergency help for chest pain, unusual breathlessness or near-fainting.'],
 ids:['walk','march','bike','swim'],refs:[aerobic,talk,['AHA · 热身与整理 / Warm-up and cool-down','https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down'],['NIH · 气体交换 / Gas exchange','https://www.nhlbi.nih.gov/health/lungs']],
 quiz:{q:['平地快走时哪种感觉通常接近中等强度？','Which feeling usually suggests moderate effort on a level walk?'],
 options:[['轻松唱完整首歌','You can sing effortlessly'],['只能说几个字就得换气','You need a breath after a few words'],['能交谈，但唱歌有点费劲','You can talk but singing is difficult']],
 correct:2,why:['谈话测试粗略反映相对强度。只能说几个字通常提示强度更高，天气和个人状态也会改变感受。','The talk test estimates relative intensity. A few words per breath usually means more vigorous effort. Conditions and individual readiness also matter.']}
},
{
 id:'power',name:['平衡与爆发力','Balance and power'],
 goal:['平衡训练关注如何稳住重心，功率训练关注能多快地产生机械功。走路转向、快速起身和运动变向都需要两种能力配合。','Balance work develops control of your centre of mass. Power work develops how quickly you can do mechanical work. Turning, rising quickly and changing direction draw on both abilities.'],
 how:['感觉系统告诉大脑身体正往哪里偏，踝、髋和躯干共同调整。提高起身功率时，先确认能稳稳坐下和站起，再尝试用可控的阻力较快地伸髋伸膝。','Sensory feedback tells the brain how the body is moving. The ankles, hips and trunk respond together. For sit-to-stand power, first check a steady rise and descent, then practise brisk hip and knee extension against manageable resistance.'],
 example:['先热身。扶稳台面，单脚站立每侧 5–10 秒，两轮。休息后，若普通坐站已很稳，可用靠墙稳固椅子试 3 次稍快起身、慢慢坐下。双脚保持着地。','Warm up first. Hold a counter and try two rounds of 5–10 seconds on each foot. Rest. If ordinary chair rises are steady, try three slightly brisker rises with a slow return on a sturdy chair against a wall. Keep both feet grounded.'],
 progress:['平衡练习可逐渐延长稳定时间，保留随时能扶住的台面。快速起身看速度和落座控制，一旦明显变慢或失稳就结束这组。分开观察稳与快两项表现。','For balance, add steady seconds with support within reach. For brisk chair rises, track speed and a controlled landing. End the set when speed clearly drops or stability fades. Consider balance and speed separately.'],
 trap:['避免把不稳定表面、快速发力和大负荷叠加。普通坐站未掌握、近期跌倒或有眩晕时，先跳过速度练习并按需接受专业评估。','Avoid combining unstable surfaces, speed and heavy loads. Skip speed work if basic rises are unsteady, after a recent fall or with dizziness. Seek professional guidance as needed.'],
 ids:['balance','lunge','side','sitstand','speedStand','carry'],refs:[balancePractice,acsm,['NIH · 平衡感知 / Balance systems','https://www.nidcd.nih.gov/health/balance-disorders']],
 quiz:{q:['快速坐站练到后几次明显变慢，还开始重重坐下，怎么办？','Your brisk chair rises slow down and you begin dropping into the seat. What should you do?'],
 options:[['加重量保持刺激','Add weight to maintain the challenge'],['结束这组并休息，必要时改普通坐站','Rest and return to regular rises if needed'],['闭眼继续挑战平衡','Continue with eyes closed']],
 correct:1,why:['这组的目标是有控制地快速发力。速度和落座控制同时下降时，继续凑次数已偏离目标。','The aim is fast force production with control. Once both speed and control fade, extra repetitions no longer serve that goal.']}
},
{
 id:'planning',name:['训练编排与恢复','Planning and recovery'],
 goal:['先想好本周想练什么、哪几天有空、哪里可以安全练。给同一肌群两次较费力的练习留出恢复时间。','Choose a weekly goal, a few times you can keep and a suitable space. Leave recovery time between challenging sessions for the same muscles.'],
 how:['一般健康成人可逐步安排每周至少两天的力量活动，覆盖腿、髋、背、腹、胸、肩和手臂。刚开始可选不相邻的两天。先轻松走动热身，再以小幅度或轻阻力排练主动作。正式练习之间休息到能稳定重复。','Healthy adults can build toward strength activities on at least two days a week, covering the legs, hips, back, abdomen, chest, shoulders and arms. Start with nonconsecutive days. Warm up with easy movement, rehearse the main task with reduced range or load and rest until you can repeat it with control.'],
 example:['举例，周一和周四各练一次坐站、墙壁俯卧撑、弹力带划船和鸟狗式。先用熟悉的难度，每个动作试一组，其他日子可按状态散步或休息。没有安全锚点时先空手学划船路径。','For example, practise chair rises, wall push-ups, band rows and bird dogs on Monday and Thursday. Try one manageable set of each. Walk or rest on other days as needed. Without a safe anchor, rehearse the rowing path without resistance.'],
 progress:['下一次热身时，先看看呼吸、控制和舒适度是否如常。感觉轻松时再考虑只调整一项，例如多做一次。疲劳明显就减量或改天练，出现疼痛时停止相应动作。','During the next warm-up, notice your breathing, control and comfort. If the exercise feels easy, consider one small change such as one extra repetition. Reduce the work or reschedule if fatigued. Stop any painful exercise.'],
 trap:['动作示范的播放时间不能代表训练量。错过一节课无需把两节合并，也不必用酸痛或出汗来证明练得有效。','Playback time does not measure training load. You can reschedule a missed class without doubling up. Soreness and sweating are not measures of training quality.'],
 ids:['march','sitstand','wallpushup','bandrow','row','bird','walk'],refs:[adult,acsm,rest],
 quiz:{q:['昨天练腿后今天仍明显疲劳，热身时坐回椅面也控制不住，怎么办？','Your legs still feel very tired after yesterday’s session and you cannot lower onto a chair smoothly during warm-up. What now?'],
 options:[['先暂停这项训练，恢复后再试','Pause this exercise and try again after recovering'],['改成快速坐站','Switch to fast chair rises'],['增加重量来练稳定性','Add weight to work on stability']],
 correct:0,why:['需要先恢复基本控制，再考虑速度或负荷。如果不适持续或反复，先请专业人员评估。','Recover basic movement control before adding speed or load. Seek professional assessment for persistent or recurring symptoms.']}
}
];
})();
