(function(){
  var $=function(id){return document.getElementById(id)};

  /* Error state: shown on an unknown link or an unexpected failure. */
  function showErr(code,line,why){
    $("errcode").textContent=code;$("errline").textContent=line;$("errwhy").textContent=why;
    $("app").hidden=true;$("errview").hidden=false;
  }
  function hideErr(){$("errview").hidden=true;$("app").hidden=false}
  function route(){
    var h=location.hash.replace(/^#/,"");
    if(h===""||h==="register"||h.indexOf("comment-")===0){hideErr();return}
    showErr("404","Error 404: module not found","This page does not exist or has moved. The link may be mistyped or out of date.");
  }
  window.addEventListener("hashchange",route);
  $("errback").addEventListener("click",function(){hideErr()});
  var failed=function(){showErr("ERR","Error: something broke while running","Something went wrong on this page. Go back to registration and try again. If it keeps happening, reload the page.")};
  window.addEventListener("error",function(e){if(e&&e.error)failed()});
  window.addEventListener("unhandledrejection",failed);
  route();
  try{
    var d=new Date(Date.UTC(2026,11,12,15,0));
    $("local").textContent="Your local time: "+d.toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
  }catch(e){}

  var db=null,uid=null;
  function showDone(name){
    $("form").hidden=true;$("done").hidden=false;
    $("doneText").textContent="Thanks, "+name+". Your spot for December 12 is saved.";
  }
  (async function init(){
    try{
      var u=await claude.use("user"); db=await claude.use("db");
      if(u&&db){uid=await u.id();
        var snap=await db.doc("signups/"+uid).get();
        var v=snap&&(typeof snap.data==="function"?snap.data():snap.data);
        if(v&&v.name)showDone(v.name);}
    }catch(e){}
  })();

  $("form").addEventListener("submit",async function(ev){
    ev.preventDefault();
    var msg=$("msg");msg.className="msg";msg.textContent="";
    var name=$("name").value.trim(),email=$("email").value.trim();
    if(!name){msg.className="msg err";msg.textContent="Enter your name.";$("name").focus();return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){msg.className="msg err";msg.textContent="Enter a valid email address, like name@example.com.";$("email").focus();return}
    if(!db||!uid){msg.className="msg err";msg.textContent="Something wrong happened, please try again. If this keeps occuring, reload the page. If the problem is not fixed, please try restarting your device";return}
    var btn=$("submit");btn.disabled=true;
    try{
      await db.doc("signups/"+uid).set({
        name:name,email:email,
        level:document.querySelector('input[name="level"]:checked').value,
        linkedin:$("linkedin").value.trim(),
        question:$("question").value.trim(),
        registeredAt:new Date().toISOString()
      });
      showDone(name);
    }catch(e){
      msg.className="msg err";msg.textContent="Your registration was not saved. Check your connection and try again.";
    }finally{btn.disabled=false}
  });
})();
