// ---------- the quest "Shelter Nine": its steps in words, and the notes of other people. Spoilers from here on ----------
// What is said out loud stands in tools/questlines.json. tools/questvoices.py makes questdata.js (QREC) and quest/say.bin from it.
// Every clue: [id, mission, kind, x, z, height over the ground (null: on the floor), turn, title, where it was found, lines]
// kinds: note, log (a book), tape (a recorder that plays), finder (the group takes it). Lines of a tape that is spoken come from QREC.
// Side stories have mission 0. New clues can be added anywhere: worlds save the ids, never the order
const MISN=['','Calling all shelters','Three towers','The medic','Tess’s case','Light in the valley','The dish','Tom Hask','Shelter Nine'];
const CLUES=[
 ['tape1',1,'tape',21.1,-16.85,.9,-.2,'Tess’s first tape','The police station in Grimfield',null],
 ['finder',1,'finder',21.72,-16.85,.9,.5,'The signal finder','The police station in Grimfield',null],
 ['tape2',2,'tape',TRUCK.x+Math.sin(TRUCK.a+.62)*3.1,TRUCK.z+Math.cos(TRUCK.a+.62)*3.1,null,TRUCK.a+1.2,'Tess’s second tape','The wrecked truck in the forest',null],
 ['tape3',7,'tape',CAB9T[0],CAB9T[1],.9,CAB9T[2],'Tom’s tape','The cabin by the quarry',null],
 // ---- other people: every one of them hid something ----
 ['s_ranger',0,'note',-84.3,89.75,null,.3,'Note on the porch','The ranger cabin',
  ['Ben, I have gone down to the road to meet you. If we miss each other: I put the good things where your mother would never look.','Behind the house, close to the wall, right by the vegetables she hates.']],
 ['s_farm',0,'note',-323.2,286.6,null,-.4,'Letter in the barn','Ashdown Farm',
  ['They come and take what they want now, the men with the red scarves. The pig, the diesel, my brother’s boots.','They never walk behind the two silos, because of the smell. So that is where I put the rest.']],
 ['s_saw',0,'note',-66.4,-345.6,1.1,.2,'Shift list at the sawmill','The sawmill',
  ['Monday: nobody. Tuesday: nobody. Wednesday: me.','I don’t know how to stop coming here. I hid the box at the edge of the yard, past the big log pile in the east. In case one of you comes back to work.']],
 ['s_lake',0,'note',-318.1,-51.2,null,.6,'Paper under a stone','The pier at the lake',
  ['We rowed out every night and slept in the boat. They can’t swim.','Then it got too cold. Our things are on the shore, next to the boat that is pulled up in the west. Take them. We are trying for the hospital.']],
 ['s_diner',0,'tape',311.6,-10.9,.9,-.2,'Order for table 6','The diner on Route 9',
  ['Table six. Two pancakes, one coffee, and one big box of ammunition.','That is what the man wanted to pay with. I said keep it. I said hide it out back, behind the dumpster, before somebody shoots you for it.','He never came back for it. Nobody did. I still laid his table.']],
 ['s_motel',0,'note',-131.3,581.6,1.24,.1,'Bill from the Sunset Motel bar','The bar of the Sunset Motel',
  ['Room 4 drank for nine people and there is only one of them in there.','He paid with a box full of army things. I don’t want it in my bar. It stands outside in the grass, at the back wall. H.']],
 ['s_air',0,'note',541.4,22.4,null,.5,'Boarding card with writing on it','The airport',
  ['Gate 3. They took forty of us and left the rest. I had the children, so I gave my bag to nobody and hid it instead.','Out of the front doors, turn towards the south end of the terminal. It stands by the wall.','If you find it you are still alive. I am glad.']],
 ['s_school',0,'note',-618.1,475.4,1.24,-.1,'Homework','The school in Harrow',
  ['What I did in my holiday. By Mila, 2B.','We live in the school now. My teacher has hid a treasure behind the slide on the playground. It is for when we get a big trip. I am not supposed to tell.','Then in red pen: "Well written, Mila."']],
 ['s_trailer',0,'note',-631.4,-194.2,null,.9,'Song on the back of a map','Pinewood trailer park',
  ['Seven by the fire and then there were three. One kept the guns and one kept the key.','One kept a box where the wind never goes: straight west of the fire, behind the trailer, where the forest looks in.']],
 ['s_orchard',0,'note',226.3,603.6,null,.2,'Note from the apple picker','Hollis Orchard, in the shed',
  ['Three rows of apples and then a fourth. Under the last trees at the far south end I dug a hole and then was too tired to fill it.','So the box just stands there. Help yourself. And water the trees, if you have a minute.']],
 ['s_elms',0,'note',-3.2,-589.4,1.24,.2,'Letter that was never sent','The pub in Elmsworth',
  ['Dear Ada. The post stopped, so I read all the letters. Somebody had to. Most of them say the same: come home.','Your parcel never left either. I put it behind the post office, by the wall, with your name on it. I am sorry I opened it.']],
 ['s_cinema',0,'tape',-571.4,538.3,1.24,.2,'The last showing','The cinema in Harrow',
  ['Ladies and gentlemen, the film tonight is the same as last night.','I run it for the noise. They stand in front of the screen and they are quiet. It is the best audience I ever had.','If you came for the cash box: it is in the alley on the east side, by the bins. I have no use for it. Enjoy the film.']]
];
// where the signal finder gets a line on the truck. Any order, two lines are enough
const TOWERS3=[{id:'b1',n:'the tower in Grimfield',x:-46,z:48,y:11.76},{id:'b2',n:'the lookout at Hollow Lake',x:-422.58,z:-64.97,y:8.96},{id:'b3',n:'the tower in Southgate',x:-51.15,z:261.44,y:21.16}];
// what we did, as it stands in the notebook: [mission, title, lines]
const STEPS={
 finder:[1,'The signal finder',['An antenna on a handle. It beeps when it hears the beacon in the crew’s truck. From the ground it hears nothing: it has to go up high.']],
 b1:[2,'A line from Grimfield',['We heard the beacon from the tower in Grimfield and drew the line on the map.']],
 b2:[2,'A line from Hollow Lake',['We heard the beacon from the lookout at Hollow Lake and drew the line on the map.']],
 b3:[2,'A line from Southgate',['We heard the beacon from the tower in Southgate and drew the line on the map.']],
 jfound:[3,'Jonas Reed',['We found the medic in the flats in Harrow, on the third floor. He is alive, but the wound in his leg is infected.']],
 jsafe:[3,'Jonas is safe',['We brought him to the trading post. He has a radio there, and he looks after anybody who comes in hurt.']],
 ckey:[4,'The key to the strongbox',['The raiders keep what they steal in a strongbox in their camp. This is the key to it.']],
 case:[4,'Tess’s case',['A grey case with the Halden tree on the lid. On the card inside: the code for the door, 4 1 7 9. Under it, in Tess’s writing, a password.']],
 gpower:[5,'Light in the valley',['The big generator at the power station runs. The power goes to Shelter Nine and to the crane in the quarry.']],
 dsig:[6,'The dish',['We turned the dish on the radio mast until the needle stood still. The Institute can hear us now.']],
 okill:[7,'Tom Hask',['The big one in the quarry was Tom. He can rest now.']],
 tkey:[7,'The key to Shelter Nine',['It hung round his neck on a chain, all this time.']],
 nopen:[8,'Shelter Nine is open',['A heavy door, an air lock and clean air. The dead can not get in. There are beds, a kitchen, a workshop, a store and a radio room.']]};
