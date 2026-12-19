const sources={
  "cook": [
    "Captainjamescookportrait.jpg",
    "Carte_Reduite_du_Globe_Terrestre_by_Jacques-Nicolas_Bellin_1764.jpg",
    "Harrison_H4_clock_in_The_principles_of_Mr_Harrison's_time-keeper_1767.jpg",
    "'Resolution'_and_'Discovery'_off_the_coast_of_Tahiti_RMG_D2537_(cropped).tiff",
    "James_Cook's_portrait_by_William_Hodges.jpg",
    "John_Webber_-_Ship_Cove,_Queen_Charlotte_Sound_-_Google_Art_Project.jpg",
    "Hapee_Tonga_boxing_SLNSW_FL3445398.jpg",
    "An_Inland_View_in_Atooi,_One_of_the_Sandwich_Islands_(1785).jpg",
    "The_Inside_of_a_House_in_Nootka_Sound.jpg",
    "John_Webber_-_'Kealakekua_Bay_and_the_village_Kowroaa',_1779,_ink,_ink_wash_and_watercolor.jpg"
  ],
  "moon": [
    "Apollo_11_Crew.jpg",
    "Apollo_11_Saturn_V_SN_SA506_(69-HC-620).jpg",
    "Apollo_11_Launch_-_GPN-2000-000630.jpg",
    "Apollo_11_CSM_photographed_from_Lunar_Module_(AS11-37-5445).jpg",
    "Earth,_Moon_and_Lunar_Module,_AS11-44-6643_c.jpg",
    "Apollo_11_Lunar_Module_Eagle_in_landing_configuration_in_lunar_orbit_from_the_Command_and_Service_Module_Columbia.jpg",
    "Apollo_11_Landing_Site_&_West_Crater.png",
    "Buzz_Aldrin's_bootprint_on_the_Moon,_AS11-40-5877.jpg",
    "Splashdown_3.jpg",
    "President_Nixon_welcomes_the_Apollo_11_astronauts_aboard_the_U.S.S._Hornet.jpg"
  ],
  "ship": [
    "Titanic_under_construction.jpg",
    "RMS_Titanic_3_(cropped_to_ship).jpg",
    "Titanic_in_Southampton.jpg",
    "Titanic's_first_class_gymnasium.jpg",
    "Titanic-Cobh-Harbour-1912.JPG",
    "EJ_Smith.jpg",
    "Stöwer_Titanic.jpg",
    "Titanic_lifeboat.jpg",
    "Molly_brown_rescue_award_titanic.jpg",
    "Titanic_paperboy_crop.jpg"
  ]
};
const captions={
  cook:[
    "James Cook by Nathaniel Dance-Holland",
    "Jacques-Nicolas Bellin’s world chart, 1764",
    "Harrison’s H4 marine timekeeper, 1767",
    "The expedition’s two ships off Tahiti",
    "Cook portrayed by William Hodges",
    "An anchorage sketched by John Webber",
    "A boxing match witnessed during the voyage",
    "An inland view from the expedition, published in 1785",
    "Inside a coastal home, after John Webber",
    "John Webber’s view of the bay, 1779"
  ],
  moon:[
    "The Apollo 11 crew","The launch vehicle on its way to the pad","Liftoff from Kennedy Space Center",
    "The command and service modules in orbit","Earth above the lunar horizon","The lander in lunar orbit",
    "The lunar landing site","A bootprint in lunar soil","The recovery operation","The astronauts in quarantine"
  ],
  ship:[
    "Titanic under construction","The new liner at sea","Titanic alongside the quay","The first-class gymnasium",
    "Titanic at her last European stop","Captain Edward Smith","The sinking imagined by Willy Stöwer",
    "A lifeboat approaches rescue","Margaret Brown honours the rescuers","News of the sinking reaches London"
  ]
};
export function illustration(topic,i){
  const key=topic+(i+1);
  return {
    src:"assets/weekly/"+key+(key==="moon7"?".png":".jpg"),
    caption:captions[topic][i],
    url:"https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(sources[topic][i]),
    attribution:key==="cook9"?"After John Webber · John Carter Brown Library":topic==="moon"?"NASA / U.S. government":"Wikimedia Commons",
    shared:key==="cook9"
  };
}
