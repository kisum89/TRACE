// Each record contains a source, ISO timestamp, log text and optional file contents.
// Each question contains choices, the zero-based correct index, supporting record numbers,
// a hint and a debrief. Record numbers start at 1.
const cases = [
{
 title:"The missing trailer",level:"Beginner",
 brief:"A film editor says the final trailer vanished from a shared folder. Was it deleted? Follow the file through the studio logs and decide what you can prove.",
 records:[
 ["Support ticket","2026-12-09T18:15Z","Ticket 208 · Studio 6\n“I can’t find North.mov in /Final. Someone must have deleted it. We screen in an hour.”"],
 ["Storage audit","2026-12-09T18:06Z","session = K4\naction  = DELETE · SUCCESS\nobject  = F-81\npath    = /Final/North_old.mov"],
 ["Sign-in log","2026-12-09T18:01Z","account = edit-room\nsession = K4 · SIGNED IN\ndevice  = BAY-03\naccess  = shared workstation"],
 ["Folder snapshot","2026-12-09T18:00Z","/Final/\nF-18   North.mov       430 MB\nF-81   North_old.mov   422 MB"],
 ["Storage audit","2026-12-09T18:08Z","session = K4\naction  = MOVE · SUCCESS\nobject  = F-18\nfrom    = /Final/North.mov\nto      = /Review/North.mov"],
 ["Folder snapshot","2026-12-09T18:16Z","/Review/\nF-18   North.mov   430 MB\nF-27   South.mov   512 MB"]
 ],
 questions:[
 ["Which object was the editor looking for?",["F-81","F-18","F-27"],1,[4],"Find the snapshot from before the ticket. Match the exact filename.","E4 maps North.mov to F-18. The similar name in the deletion record belongs to a different file."],
 ["What happened to the requested file? Cite the action and the later snapshot.",["Deleted at 18:06","Still in /Final at 18:16","Moved to /Review and present there at 18:16"],2,[5,6],"Follow the object ID through the audit and confirm its destination.","E5 records a successful move. E6 independently lists the same object in /Review. Neither proves its contents stayed unchanged."],
 ["How precisely can you attribute the move? Cite the sign-in and action.",["Session K4 on shared BAY-03","The editor who filed the ticket","A malicious outsider"],0,[3,5],"Look for a common session value. Is the account personal?","E3 and E5 link the action to a shared session. Identifying the person or motive would require more evidence."]
 ]
},
{
 title:"The midnight revision",level:"Intermediate",
 brief:"Two versions of a studio cue sheet arrived with different names. Compare the text against the approved master and reconstruct the handoff across midnight. All files use UTF-8 without a trailing newline.",
 records:[
 ["Delivery log","2026-12-10T00:12Z","received = Final.txt\npackage = P9","Cue 07 | fade 8s"],
 ["Approved master","2026-12-09T23:50Z","signed-off version · Cue.txt","Cue 07 | fade 3s"],
 ["Transfer log","2026-12-09T16:05-08:00","sent = Review.txt\npackage = P8","Cue 07 | fade 3s"],
 ["Support ticket","2026-12-10T00:17Z","“The file called Final must be the one we approved. Can you verify it?”"],
 ["Export log","2026-12-10T00:09Z","exported = Final.txt\npackage = P9\noperator = unrecorded","Cue 07 | fade 8s"]
 ],
 questions:[
 ["Which transfer matches the master by content? Cite the master and match.",["P9 delivery","P8 transfer","Neither"],1,[2,3],"Calculate both SHA-256 values. Names are excluded.","E2 and E3 have identical text and digests despite different names."],
 ["How long before the P9 export was P8 sent? Cite both events.",["4 minutes","8 hours and 4 minutes","P8 was sent later"],0,[3,5],"Convert the transfer time to UTC or pin both events.","E3 converts to 00:05 UTC on December 10. E5 follows at 00:09 UTC."],
 ["What does comparing the P9 export and receipt establish?",["An operator intentionally altered the cue","The transfer changed the fade time","Both P9 copies contain the same eight-second fade"],2,[1,5],"Compare the exported and received bytes separately from approval.","E5 and E1 match. The difference from the master was already present at export. Intent remains unknown."]
 ]
}]
