using System;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Collections.Generic;
using System.Threading.Tasks;
class Orbit : ApplicationContext {
 [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);
 [DllImport("user32.dll")] static extern IntPtr FindWindow(string name,string title);
 [DllImport("user32.dll")] static extern IntPtr FindWindowEx(IntPtr root,IntPtr after,string name,string title);
 [DllImport("user32.dll")] static extern IntPtr SetParent(IntPtr child,IntPtr parent);
 [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr child);
 [DllImport("user32.dll")] static extern bool IsWindow(IntPtr window);
 [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr window,int cmd);
 [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h,int index);
 [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h,int index,int style);
 [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int t,int flags);
 [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr h,ref Point pt);
 [DllImport("user32.dll")] static extern bool SetLayeredWindowAttributes(IntPtr h,int key,byte alpha,int flags);
 [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr w,uint msg,IntPtr a,IntPtr b,uint f,uint ms,out IntPtr r);
 [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h,out RECT r);
 [StructLayout(LayoutKind.Sequential)] struct RECT{public int left,top,right,bottom;}
 static string root=AppDomain.CurrentDomain.BaseDirectory;
 static string state=Directory.CreateDirectory(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Orbitarium")).FullName; static string log=Path.Combine(state,"status.log");
 static void Log(string s){File.AppendAllText(log,DateTime.Now.ToString("T")+" "+s+Environment.NewLine);}
 class PanelForm:Form{
  protected override bool ShowWithoutActivation{get{return true;}}
  public WebView2 view=new WebView2();
  public bool stopped=false,ready=false;
  public int id;
  public Rectangle bounds;
  public PanelForm(){FormBorderStyle=FormBorderStyle.None;ShowInTaskbar=false;BackColor=Color.Black;AutoScaleMode=AutoScaleMode.None;view.Dock=DockStyle.Fill;Controls.Add(view);}
  public void Send(string message){if(ready)view.CoreWebView2.PostWebMessageAsString(message);}
 }
 List<PanelForm> panes=new List<PanelForm>();
 NotifyIcon tray=new NotifyIcon();
 Timer tick=new Timer();
 IntPtr parent,icons;
 bool pause=false,cycle=true,autoPause=false;
 DateTime next=DateTime.Now.AddMinutes(15);
 static readonly string[] names={"Sun","Mercury","Venus","Earth","Moon","Mars","Jupiter","Saturn","Uranus","Neptune","Orion Nebula","Andromeda","Sagittarius A*","Pluto","Ceres","Charon","Io","Europa","Ganymede","Callisto","Titan","Enceladus","Mimas","Tethys","Dione","Rhea","Iapetus","Miranda","Ariel","Umbriel","Titania","Oberon","Triton","55 Cancri e","Kepler-16 b","TRAPPIST-1 e","HD 189733 b","Kepler-22 b","WASP-76 b","51 Pegasi b","TRAPPIST-1 h","GJ 1214 b","Kepler-47 c","Betelgeuse","Rigel","Proxima Centauri","Sirius B","Aldebaran","Whirlpool Galaxy","Sombrero Galaxy","Pinwheel Galaxy","Cartwheel Galaxy","Centaurus A","Triangulum Galaxy","Antennae Galaxies","Sculptor Galaxy","NGC 1300","Needle Galaxy","Cigar Galaxy","Pillars of Creation","Horsehead Nebula","Cosmic Cliffs","Helix Nebula","Eagle Nebula","Twin Jet Nebula","Tarantula Nebula","Ring Nebula","Lagoon Nebula","Carina Nebula","Veil Nebula","Bubble Nebula","NGC 346","Butterfly Nebula","ESO 456-67","Eta Carinae","V838 Monocerotis","Alpha Centauri","Pleiades","Omega Centauri","Westerlund 2","Wolf–Rayet 140","NGC 3603","Crab Nebula","Cassiopeia A","Kepler’s Supernova","Tycho’s Supernova","Pandora’s Cluster","Perseus Cluster","Jellyfish Nebula","Neutron Star Merger"};
 static readonly string[] groups={"Stars & clusters","Solar System","Solar System","Solar System","Moons & dwarf planets","Solar System","Solar System","Solar System","Solar System","Solar System","Nebulae","Galaxies","Extreme universe","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Moons & dwarf planets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Exoplanets","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Galaxies","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Nebulae","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Stars & clusters","Extreme universe","Extreme universe","Extreme universe","Extreme universe","Extreme universe","Extreme universe","Extreme universe","Extreme universe"};
 readonly Random rng=new Random();
 readonly List<int> pool=new List<int>();
 readonly List<int> pair=new List<int>();
 bool lockEnabled=false,locking=false;
 int requested=-1;
 volatile bool wakePending=false;
 DateTime lastWake=DateTime.MinValue;
 void Session(object sender,Microsoft.Win32.SessionSwitchEventArgs e){
 if(e.Reason==Microsoft.Win32.SessionSwitchReason.SessionUnlock||e.Reason==Microsoft.Win32.SessionSwitchReason.ConsoleConnect)wakePending=true;
 }
 void Power(object sender,Microsoft.Win32.PowerModeChangedEventArgs e){
 if(e.Mode==Microsoft.Win32.PowerModes.Resume)wakePending=true;
 }
 async void SyncLock(){
 if(pair.Count==0)return;
 try{File.WriteAllText(Path.Combine(state,"last-pair.txt"),string.Join(",",pair));}catch{}
 if(!lockEnabled)return;
 requested=pair[0];if(locking)return;
 locking=true;
 try{while(requested>=0){
 int index=requested;requested=-1;
 string path=Path.Combine(root,"universe","Lock",index+".jpg");
 var read=Windows.Storage.StorageFile.GetFileFromPathAsync(path);
 for(int n=0;n<200&&((Windows.Foundation.IAsyncInfo)read).Status==Windows.Foundation.AsyncStatus.Started;n++)await Task.Delay(50);
 var write=Windows.System.UserProfile.LockScreen.SetImageFileAsync(read.GetResults());
 for(int n=0;n<300&&((Windows.Foundation.IAsyncInfo)write).Status==Windows.Foundation.AsyncStatus.Started;n++)await Task.Delay(50);
 write.GetResults();
 var uri=Windows.System.UserProfile.LockScreen.OriginalImageFile;
 Log("Lock screen "+index+" "+names[index]+" path confirmed "+(uri!=null&&uri.LocalPath==path));
 }}catch(Exception ex){Log("Lock screen unavailable: "+ex.Message);}finally{locking=false;}
 }
 void StartupPair(){
 try{foreach(string id in File.ReadAllText(Path.Combine(state,"last-pair.txt")).Split(','))pair.Add(int.Parse(id));}catch{}
 Deal(Screen.AllScreens.Length,-1,true);
 }


 void Deal(int count,int manual,bool motion=false){
 var previous=new List<int>(pair);pair.Clear();
 if(manual>=0){pool.Remove(manual);pair.Add(manual);}
 while(pair.Count<count){
 if(pool.Count==0)for(int j=0;j<names.Length;j++)pool.Add(j);
 var options=pool.FindAll(j=>!pair.Contains(j)&&!previous.Contains(j));
 if(options.Count==0)options=pool.FindAll(j=>!pair.Contains(j));
 if(options.Count==0){pool.Clear();continue;}
 if(motion){
 var rotating=options.FindAll(j=>(j>=0&&j<10)||(j>=13&&j<=42));
 if(rotating.Count>0)options=rotating;
 }
 int chosen=options[rng.Next(options.Count)];pool.Remove(chosen);pair.Add(chosen);
 }
 }
 void Pick(int manual=-1,bool motion=false){
 Deal(panes.Count,manual,motion);next=DateTime.Now.AddMinutes(15);
 foreach(var p in panes)p.Send(pair[p.id].ToString());SyncLock();
 }
 static void Verify(){
 var app=new Orbit();var seen=new HashSet<int>();
 for(int i=0;i<450;i++){
 var last=new List<int>(app.pair);app.Deal(2,-1);
 foreach(var j in app.pair)if(last.Contains(j)||!seen.Add(j))throw new Exception("duplicate");
 if(seen.Count==names.Length)seen.Clear();
 }
 File.WriteAllText(root+"schedule-test.txt","450 pairs passed, "+names.Length+" destinations");
 }
 void Menu(){
 var menu=new ContextMenuStrip();
 var stop=menu.Items.Add("Pause motion");
 stop.Click+=(o,e)=>{pause=!pause;stop.Text=pause?"Resume motion":"Pause motion";Update();};
 menu.Items.Add("Next destination",null,(o,e)=>Pick());
 var list=new ToolStripMenuItem("Main display");
 menu.Items.Add(list);menu.Items.Add("Destination guide",null,(o,e)=>System.Diagnostics.Process.Start(System.IO.Path.Combine(root,"universe","Guide.html")));
 var sections=new Dictionary<string,ToolStripMenuItem>();
 for(int j=0;j<names.Length;j++){int k=j;string label=groups[j];
 if(!sections.ContainsKey(label)){sections[label]=new ToolStripMenuItem(label.Replace("&","&&"));list.DropDownItems.Add(sections[label]);}
 sections[label].DropDownItems.Add(names[j],null,(o,e)=>Pick(k));}
 var speed=new ToolStripMenuItem("Motion speed");menu.Items.Add(speed);
 foreach(var s in new string[]{"0.5","1","2","4"}){string v=s;speed.DropDownItems.Add(s+"×",null,(o,e)=>{foreach(var p in panes)p.Send("speed"+v);});}
 var shuffle=new ToolStripMenuItem("Shuffle every 15 minutes"){Checked=true,CheckOnClick=true};
 shuffle.CheckedChanged+=(o,e)=>{cycle=shuffle.Checked;next=DateTime.Now.AddMinutes(15);};menu.Items.Add(shuffle);
 var link=new ToolStripMenuItem("Match lock screen to main display (this session)"){Checked=false,CheckOnClick=true};link.CheckedChanged+=(o,e)=>{lockEnabled=link.Checked;if(lockEnabled)SyncLock();};menu.Items.Add(link);var covered=new ToolStripMenuItem("Pause behind maximized apps"){Checked=false,CheckOnClick=true};
 covered.CheckedChanged+=(o,e)=>autoPause=covered.Checked;menu.Items.Add(covered);
 menu.Items.Add("Exit to static slideshow",null,(o,e)=>ExitThread());
 tray.Icon=File.Exists(root+"Orbit.ico")?new Icon(root+"Orbit.ico"):SystemIcons.Application;tray.Text="Orbitarium Live";tray.ContextMenuStrip=menu;tray.Visible=true;
 }
 void Desktop(){parent=IntPtr.Zero;icons=IntPtr.Zero;
 IntPtr prog=FindWindow("Progman",null),r;
 if(prog==IntPtr.Zero)throw new Exception("Desktop unavailable");
 SendMessageTimeout(prog,0x052C,(IntPtr)13,(IntPtr)0,2,1000,out r);
 SendMessageTimeout(prog,0x052C,(IntPtr)13,(IntPtr)1,2,1000,out r);
 icons=FindWindowEx(prog,IntPtr.Zero,"SHELLDLL_DefView",null);
 IntPtr back=FindWindowEx(prog,IntPtr.Zero,"WorkerW",null);
 Log("Progman "+prog+" icons "+icons+" wallpaper "+back);
 if(icons!=IntPtr.Zero&&back!=IntPtr.Zero){parent=prog;return;}
 IntPtr h=IntPtr.Zero;
 while((h=FindWindowEx(IntPtr.Zero,h,null,null))!=IntPtr.Zero){
 if(FindWindowEx(h,IntPtr.Zero,"SHELLDLL_DefView",null)==IntPtr.Zero)continue;
 parent=FindWindowEx(IntPtr.Zero,h,"WorkerW",null);icons=IntPtr.Zero;break;}
 if(parent==IntPtr.Zero)throw new Exception("No wallpaper layer");
 }
 void Attach(PanelForm p){
 var h=p.Handle;var b=p.bounds;var pt=b.Location;ScreenToClient(parent,ref pt);
 SetWindowLong(h,-16,(GetWindowLong(h,-16)&0x0fffffff)|0x40000000);
 SetParent(h,parent);
 if(GetParent(h)!=parent)throw new Exception("Could not attach");
 SetWindowLong(h,-20,GetWindowLong(h,-20)|0x080000a0|(icons!=IntPtr.Zero?0x80000:0));
 if(icons!=IntPtr.Zero)SetLayeredWindowAttributes(h,0,255,2);
 p.Show();
 if(!SetWindowPos(h,icons,pt.X,pt.Y,b.Width,b.Height,0x70))throw new Exception("Position failed");
 Log("Attached "+p.id+" "+h+" "+b+" above "+GetWindow(h,2)+" below "+GetWindow(h,3));
 }
 async Task StartDisplay(Screen screen,CoreWebView2Environment env){
 var p=new PanelForm(){id=panes.Count,bounds=screen.Bounds};
 panes.Add(p);p.Bounds=screen.Bounds;
 var handle=p.Handle;
 await p.view.EnsureCoreWebView2Async(env);
 var web=p.view.CoreWebView2;
 web.ProcessFailed+=(o,e)=>{if(!p.IsDisposed&&!repairing){Log("Renderer failed "+e.ProcessFailedKind);Repair();}};
 web.Settings.AreHostObjectsAllowed=false;web.Settings.AreDevToolsEnabled=false;web.Settings.AreDefaultContextMenusEnabled=false;web.Settings.IsZoomControlEnabled=false;
 int count=0;
 web.WebMessageReceived+=(o,e)=>{
 try{
 string m=e.TryGetWebMessageAsString();
 if(m.StartsWith("ready"))count=0; if(!m.StartsWith("frames")||count++<4)Log(p.id+" "+m);
 if(m.StartsWith("error")){ExitThread();return;}
 if(m.StartsWith("ready")&&!p.ready){Attach(p);p.ready=true;}
 }catch(Exception err){Log(err.ToString());ExitThread();}
 };
 var entry=new Uri(root+"Universe.html");
 web.NavigationStarting+=(o,e)=>{Uri dest; if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out dest)||!dest.IsFile||!string.Equals(dest.LocalPath,entry.LocalPath,StringComparison.OrdinalIgnoreCase))e.Cancel=true;};
 web.NewWindowRequested+=(o,e)=>e.Handled=true;
 web.Navigate(entry.AbsoluteUri+"#"+pair[p.id]);
 }
 bool repairing;
 async void Repair(){
 if(repairing)return;repairing=true;tick.Stop();
 try{
 Log("Reconnecting to desktop");
 foreach(var p in panes)p.Dispose();panes.Clear();
 for(int retry=0;;retry++){
 await Task.Delay(2500);
 try{Desktop();break;}catch{if(retry>=30)throw;}
 }
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(state,"Profile"));
 start=DateTime.Now;StartupPair();
 await StartDisplay(Screen.PrimaryScreen,env);
 foreach(var s in Screen.AllScreens)if(!s.Primary)await StartDisplay(s,env);
 SyncLock();tick.Start();
 }catch(Exception e){Log(e.Message);ExitThread();}finally{repairing=false;}
 }
 DateTime start=DateTime.Now;
 void KeepVisible(){
 if(panes.Count!=Screen.AllScreens.Length){Repair();return;}
 if(panes.Exists(p=>!p.ready))return;
 // Screen coordinates change on docking or switching the primary display.
 var monitors=new List<Screen>();monitors.Add(Screen.PrimaryScreen);
 foreach(var s in Screen.AllScreens)if(!s.Primary)monitors.Add(s);
 if(icons!=IntPtr.Zero){
 var view=FindWindowEx(parent,IntPtr.Zero,"SHELLDLL_DefView",null);
 if(view==IntPtr.Zero)return;
 icons=view;
 }
 var back=FindWindowEx(parent,IntPtr.Zero,"WorkerW",null);
 foreach(var p in panes){
 if(p.IsDisposed||GetParent(p.Handle)!=parent){Repair();return;}
 bool covered=false;
 if(icons!=IntPtr.Zero&&back!=IntPtr.Zero){
 for(var w=GetWindow(p.Handle,3);w!=IntPtr.Zero;w=GetWindow(w,3)){
 if(w==back){covered=true;break;}
 if(w==icons)break;
 }
 }
 var b=monitors[p.id].Bounds;
 RECT r;bool moved=p.bounds!=b||!GetWindowRect(p.Handle,out r)||r.left!=b.Left||r.top!=b.Top||r.right!=b.Right||r.bottom!=b.Bottom;
 if(!moved&&!covered)continue;
 var pt=b.Location;
 if(!ScreenToClient(parent,ref pt))return;
 if(!SetWindowPos(p.Handle,icons,pt.X,pt.Y,b.Width,b.Height,0x50)){Repair();return;}
 p.bounds=b;Log("Restored display "+p.id+" "+b+" static layer "+back+" covered="+covered);
 }
 }
 void Update(){
 if(!IsWindow(parent)){Repair();return;}
 KeepVisible();if(repairing)return;
 if(wakePending){wakePending=false;if(cycle&&(DateTime.Now-lastWake).TotalSeconds>12){lastWake=DateTime.Now;Pick(-1,true);}} if(cycle&&DateTime.Now>=next)Pick();
 var active=GetForegroundWindow();RECT r;GetWindowRect(active,out r);
 foreach(var p in panes){
 if(!p.ready){if((DateTime.Now-start).TotalSeconds>55){Log("Start timeout");ExitThread();return;}continue;}
 if(p.IsDisposed||GetParent(p.Handle)!=parent){Repair();return;}
 var a=Screen.FromRectangle(p.bounds).WorkingArea;
 bool off=pause||(autoPause&&active!=parent&&active!=FindWindow("Progman",null)&&active!=IntPtr.Zero&&r.left<=a.Left+2&&r.top<=a.Top+2&&r.right>=a.Right-2&&r.bottom>=a.Bottom-2);
 if(p.stopped!=off){p.Send(off?"pause":"play");p.stopped=off;Log(p.id+" "+(off?"paused":"resumed"));}
 }
 }
 async void Init(object sender,EventArgs args){
 Application.Idle-=Init;
 try{
 Menu();
 for(int retry=0;;retry++){
 try{Desktop();break;}catch(Exception e){Log(e.Message);if(retry>=30)throw;}await Task.Delay(3000);
 }
 start=DateTime.Now;StartupPair();Microsoft.Win32.SystemEvents.SessionSwitch+=Session;Microsoft.Win32.SystemEvents.PowerModeChanged+=Power;
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(state,"Profile"));
 await StartDisplay(Screen.PrimaryScreen,env);
 foreach(var s in Screen.AllScreens)if(!s.Primary)await StartDisplay(s,env);
 SyncLock();tick.Interval=1500;tick.Tick+=(o,e)=>Update();tick.Start();
 }catch(Exception err){Log(err.ToString());ExitThread();}
 }
 protected override void ExitThreadCore(){Microsoft.Win32.SystemEvents.SessionSwitch-=Session;Microsoft.Win32.SystemEvents.PowerModeChanged-=Power;tick.Stop();tray.Visible=false;tray.Dispose();foreach(var p in panes)p.Dispose();base.ExitThreadCore();}
 [STAThread] static void Main(string[] args){if(args.Length==1&&args[0]=="--verify"){Verify();return;}
 bool created;
 using(var guard=new System.Threading.Mutex(true,"Local\\OrbitariumDesktopPublic",out created)){
 if(!created)return;File.WriteAllText(log,"Orbitarium Desktop started "+DateTime.Now.ToString("s")+Environment.NewLine);
 SetProcessDpiAwarenessContext((IntPtr)(-4));Application.EnableVisualStyles();
 var app=new Orbit();Application.Idle+=app.Init;Application.Run(app);}
 }
}
