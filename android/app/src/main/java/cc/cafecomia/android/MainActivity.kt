package cc.cafecomia.android

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.BackHandler
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.ImageLoader
import coil.decode.SvgDecoder
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Brush
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.draw.shadow
import androidx.compose.runtime.saveable.rememberSaveable
import kotlinx.coroutines.launch
import kotlinx.coroutines.delay
import kotlinx.coroutines.CancellationException
import org.json.JSONObject
import org.json.JSONArray

class MainActivity : ComponentActivity() {
    private var callback by mutableStateOf<String?>(null)
    private fun accept(intent: Intent?) {
        val u = intent?.data ?: return
        if (u.scheme == "cc.cafecomia.android" && u.host == "auth") callback = u.getQueryParameter("code")
    }
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        accept(intent)
        val api = Api(applicationContext)
        setContent { CafeApp(api, callback) { callback = null } }
    }
    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); accept(intent) }
}

private val modes = linkedMapOf("feed" to "Todos", "updates" to "Atualizações", "trending" to "Em Alta", "tips" to "Dicas")
private val topics = linkedMapOf("" to "Todos", "chatgpt" to "ChatGPT", "claude" to "Claude", "lovable" to "Lovable", "codex" to "Codex", "gemini" to "Gemini", "desenvolvimento" to "Desenvolvimento", "automacao" to "Automação", "ferramentas" to "Ferramentas")

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CafeApp(api: Api, callback: String?, clearCallback: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val snack = remember { SnackbarHostState() }
    var dark by rememberSaveable { mutableStateOf(false) }
    var tab by remember { mutableStateOf("Feed") }
    var mode by remember { mutableStateOf("feed") }
    var topic by remember { mutableStateOf("") }
    var search by remember { mutableStateOf("") }
    var searchOpen by remember { mutableStateOf(false) }
    var selected by remember { mutableStateOf<String?>(null) }
    var session by remember { mutableStateOf<JSONObject?>(null) }
    var revision by remember { mutableIntStateOf(0) }
    var menu by remember { mutableStateOf(false) }
    var profileName by remember { mutableStateOf("") }
    var consent by remember { mutableStateOf(false) }
    var newsletter by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    val feedState = rememberLazyListState()
    fun external(url: String) {
        if (!url.startsWith("https://")) return
        runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
    }
    fun task(block: suspend () -> Unit) { scope.launch {
        try { block() } catch (e: CancellationException) { throw e } catch(e: Exception) { snack.showSnackbar(e.message ?: "Não foi possível concluir.") }
    } }
    fun go(name: String) {
        selected = null; menu = false; searchOpen = false
        when(name) {
            "Feed", "Em alta", "Dicas", "Atualizações" -> {
                tab = "Feed"; mode = when(name) {"Em alta" -> "trending"; "Dicas" -> "tips"; "Atualizações" -> "updates"; else -> "feed"}; topic = ""; search = ""; revision++; scope.launch { feedState.scrollToItem(0) }
            }
            "Fale Conosco" -> { tab = "Fale Conosco" }
            else -> { tab = name }
        }
    }
    fun login() { task { external(api.loginUrl()) } }
    LaunchedEffect(Unit) { try { session = api.action("session") as? JSONObject } catch (_: Exception) {} }
    LaunchedEffect(callback) {
        if (callback != null) {
            try { session = api.finishLogin(callback); tab = "Perfil"; selected = null; revision++ }
            catch(e: Exception) { snack.showSnackbar(e.message ?: "Não foi possível entrar.") }
            finally { clearCallback() }
        }
    }
    BackHandler(menu || searchOpen || selected != null || tab != "Feed" || mode != "feed") {
        when { menu -> menu = false; searchOpen -> searchOpen = false; selected != null -> selected = null; else -> go("Feed") }
    }
    val ink = if(dark) Color.White else Color(0xFF080808)
    val bg = if(dark) Color(0xFF080808) else Color.White
    val typography = Typography(bodyLarge = TextStyle(fontFamily=FontFamily.SansSerif,fontSize=17.sp,lineHeight=27.2.sp,color=ink), bodyMedium = TextStyle(fontFamily=FontFamily.SansSerif,fontSize=15.sp,color=ink))
    MaterialTheme(colorScheme = if(dark) darkColorScheme(primary=ink,background=bg,surface=bg,onSurface=ink) else lightColorScheme(primary=ink,background=bg,surface=bg,onSurface=ink),typography=typography) {
        Box(Modifier.fillMaxSize().background(bg)) {
        if(dark) CafeAsset("mobile-background.svg", Modifier.fillMaxWidth().align(Alignment.TopCenter), ContentScale.FillWidth)
        Scaffold(containerColor=Color.Transparent,snackbarHost={SnackbarHost(snack)},topBar={
            Column(Modifier.statusBarsPadding()) {
                Box(Modifier.fillMaxWidth().height(83.dp).padding(horizontal=16.dp)) {
                    CafeCircle(Modifier.align(Alignment.CenterStart), { menu=true }) { Icon(Icons.Default.Menu,"Abrir menu",Modifier.size(24.dp)) }
                    CafeAsset(if(dark)"logo-white.svg" else "logo.png",Modifier.align(Alignment.Center).size(43.dp,49.dp).clickable{go("Feed")})
                    CafeCircle(Modifier.align(Alignment.CenterEnd), {searchOpen=!searchOpen}) { CafeAsset(if(dark)"icons/white/explorar.svg" else "icons/explorar.svg",Modifier.size(24.dp)) }
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(Brush.horizontalGradient(listOf(Color.Transparent,Color.Transparent,Color(0xFF2D2D2D),Color.Transparent,Color.Transparent))))
                if(searchOpen) {
                    Row(Modifier.fillMaxWidth().padding(16.dp),verticalAlignment=Alignment.CenterVertically) {
                        OutlinedTextField(search,{search=it.take(120);selected=null;tab="Feed";mode="feed"},Modifier.weight(1f),placeholder={Text("Um café e uma pesquisa...")},singleLine=true,shape=CircleShape)
                        IconButton(onClick={searchOpen=false}){Icon(Icons.Default.Close,"Fechar pesquisa")}
                    }
                }
            }
        }) { pad ->
            Box(Modifier.fillMaxSize().padding(pad)) {
                val slug = selected
                when {
                    slug != null -> ArticleScreen(api, slug, session, revision, { go("Perfil") }, { external(it) }, { url -> context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type="text/plain"; putExtra(Intent.EXTRA_TEXT,url) }, "Compartilhar")) })
                    tab == "Feed" -> FeedScreen(api, mode, topic, search, revision, feedState, session, {go("Perfil")}) { selected = it }
                    tab == "Explorar" -> LazyColumn(Modifier.fillMaxSize(), contentPadding=PaddingValues(16.dp)) {
                        items(topics.entries.toList()) { (key,label) ->
                            ListItem(headlineContent={ Text(label, fontWeight=FontWeight.Bold) }, trailingContent={ Icon(Icons.Default.ChevronRight,"Abrir") }, modifier=Modifier.clickable { topic=key; mode="feed"; search=""; go("Feed") })
                            HorizontalDivider()
                        }
                    }
                    tab == "Dose do Dia" -> RemoteList(revision, { val ed=api.edition(); (ed?.optJSONArray("items") ?: JSONArray()).objects() }, "Nenhuma edição publicada hoje.", api, session, {go("Perfil")}) { selected=it }
                    tab == "Para depois" -> if(session?.str("username").isNullOrBlank()) EmptyScreen("Entre para acessar suas notícias salvas.", "Entrar") { go("Perfil") } else RemoteList(revision, { (api.action("saved") as JSONArray).objects() }, "Você ainda não salvou notícias.", api, session, {go("Perfil")}) { selected=it }
                    tab == "Perfil" -> Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement=Arrangement.spacedBy(14.dp)) {
                        val current = session
                        if(current == null) {
                            Text("Sua conta", fontSize=26.sp, fontWeight=FontWeight.Bold)
                            Text("Acesse com a mesma conta Google do Café com IA.")
                            Button(onClick={ login() }) { Text("Continuar com Google") }
                        } else {
                            Text(current.str("email"))
                            val existing = current.str("username")
                            Text(if(existing.isBlank()) "Concluir cadastro" else "@"+existing, fontWeight=FontWeight.Bold, fontSize=24.sp)
                            OutlinedTextField(profileName,{profileName=it}, label={Text("Nome de usuário")}, singleLine=true)
                            if(existing.isBlank()) {
                                Row(verticalAlignment=Alignment.CenterVertically) { Checkbox(consent,{consent=it}); Text("Aceito os Termos de Uso") }
                                TextButton(onClick={external("https://cafecomia.cc/termos")}) { Text("Ler termos") }
                                Row(verticalAlignment=Alignment.CenterVertically) { Checkbox(newsletter,{newsletter=it}); Text("Autorizo o recebimento da newsletter") }
                                TextButton(onClick={external("https://cafecomia.cc/politica-newsletter")}) { Text("Política da newsletter") }
                            }
                            Button(enabled=!busy && profileName.isNotBlank() && (existing.isNotBlank() || consent && newsletter), onClick={
                                busy=true; task { try { session=api.action(if(existing.isBlank()) "complete-profile" else "profile-username",json("username" to profileName,"terms_accepted" to consent,"newsletter_consent" to newsletter)) as JSONObject; profileName="" } finally {busy=false} }
                            }) { Text("Salvar perfil") }
                            if(existing.isNotBlank()) {
                                if(current.optBoolean("newsletter_active")) Button(onClick={task { api.action("unsubscribe"); session=api.action("session") as? JSONObject }}) { Text("Cancelar newsletter") }
                                else { Row(verticalAlignment=Alignment.CenterVertically){ Checkbox(consent,{consent=it}); Text("Aceito os Termos de Uso") }; Row(verticalAlignment=Alignment.CenterVertically){Checkbox(newsletter,{newsletter=it}); Text("Autorizo a newsletter")}; Button(enabled=consent && newsletter,onClick={task{api.action("subscribe",json("terms_accepted" to true,"newsletter_consent" to true));session=api.action("session") as? JSONObject}}){Text("Assinar newsletter")} }
                            }
                            OutlinedButton(onClick={task { api.action("logout"); session=null; consent=false; newsletter=false }}) { Text("Sair") }
                        }
                        TextButton(onClick={external("https://cafecomia.cc/privacidade")}) { Text("Política de privacidade") }
                    }
                    tab == "Fale Conosco" -> Column(Modifier.padding(20.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) { Text("Fale Conosco",fontSize=24.sp); TextButton(onClick={external("https://cafecomia.cc/fale-conosco")}){Text("Abrir formulário de contato")} }
                    else -> Column(Modifier.padding(20.dp), verticalArrangement=Arrangement.spacedBy(12.dp)) {
                        Text("Café com IA", fontSize=30.sp, fontWeight=FontWeight.Black)
                        Text("Sua dose diária de inteligência artificial.")
                        TextButton(onClick={external("https://cafecomia.cc/sobre")}) { Text("Conheça o projeto") }
                        TextButton(onClick={external("https://cafecomia.cc/fale-conosco")}) { Text("Fale conosco no site") }
                    }
                }
            }
        }
        if(menu) {
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha=.5f)).clickable{menu=false})
            Column(Modifier.fillMaxHeight().fillMaxWidth(.82f).widthIn(max=340.dp).clip(RoundedCornerShape(topEnd=30.dp,bottomEnd=30.dp)).background(bg).statusBarsPadding().navigationBarsPadding().verticalScroll(rememberScrollState()).padding(horizontal=18.dp,vertical=12.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.SpaceBetween) {
                    Text("Menu",fontSize=24.sp,fontWeight=FontWeight.SemiBold); CafeCircle(Modifier,{menu=false}){Icon(Icons.Default.Close,"Fechar menu",Modifier.size(22.dp))}
                }
                val entries=listOf("Feed" to "feed","Dose do Dia" to "dose-do-dia","Em alta" to "em-alta","Dicas" to "dicas","Atualizações" to "atualizacoes","Para depois" to "para-depois","Fale Conosco" to "fale-conosco","Sobre" to "sobre")
                val edge=ink.copy(alpha=.21f)
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).border(1.dp,edge,RoundedCornerShape(22.dp)).background(ink.copy(alpha=.025f))) {
                    entries.forEachIndexed { index,(label,asset) ->
                        val active=if(tab=="Feed") mode==when(label){"Feed"->"feed";"Em alta"->"trending";"Dicas"->"tips";"Atualizações"->"updates";else->""} else tab==label
                        Row(Modifier.fillMaxWidth().heightIn(min=51.dp).background(if(active)ink.copy(alpha=.07f) else Color.Transparent).clickable{go(label)}.padding(horizontal=14.dp,vertical=10.dp),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(12.dp)) {
                            if(asset=="dicas") Icon(Icons.Default.Lightbulb,"",Modifier.size(22.dp))
                            else CafeAsset("icons/"+(if(dark&&asset!="dose-do-dia")"white/" else "")+asset+".svg",Modifier.size(23.dp))
                            Text(if(label=="Sobre")"Sobre Nós" else if(label=="Dose do Dia")"Dose do dia" else label,fontSize=15.sp,fontWeight=if(active)FontWeight.SemiBold else FontWeight.Normal,color=if(asset=="dose-do-dia")Color(0xFFFD2683) else ink)
                        }
                        if(index<entries.lastIndex) HorizontalDivider(color=edge)
                    }
                }
                if(session!=null) {Text("@"+session?.str("username").orEmpty(),fontWeight=FontWeight.Medium);Text(session?.str("email").orEmpty(),fontSize=12.sp)}
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(10.dp)){
                    CafeCircle(Modifier,{dark=!dark}) { Icon(if(dark)Icons.Default.LightMode else Icons.Default.DarkMode,"Alternar tema",Modifier.size(22.dp)) }
                    TextButton(onClick={go("Perfil")}){Text(if(session==null)"Entrar" else "Meu perfil")}
                }
                Text("Privacidade e termos · Cookies",fontSize=12.sp,modifier=Modifier.clickable{external("https://cafecomia.cc/legal")})
            }
        }
        }
    }
}
@Composable
private fun EmptyScreen(text: String, action: String? = null, onAction: () -> Unit = {}) {
    Column(Modifier.fillMaxSize().padding(24.dp), horizontalAlignment=Alignment.CenterHorizontally, verticalArrangement=Arrangement.Center) { Text(text); if(action!=null) TextButton(onClick=onAction){Text(action)} }
}
@Composable
private fun Loading() { Box(Modifier.fillMaxSize(), contentAlignment=Alignment.Center){ CircularProgressIndicator() } }
@Composable
private fun FeedScreen(api: Api, mode: String, topic: String, q: String, revision: Int, state: LazyListState, session: JSONObject?, login: ()->Unit, open: (String)->Unit) {
    var posts by remember(mode,topic,q,revision){mutableStateOf<List<JSONObject>>(emptyList())}
    var offset by remember(mode,topic,q,revision){mutableIntStateOf(0)}
    var more by remember(mode,topic,q,revision){mutableStateOf(true)}
    var busy by remember(mode,topic,q,revision){mutableStateOf(true)}
    var error by remember(mode,topic,q,revision){mutableStateOf("")}
    var trigger by remember(mode,topic,q,revision){mutableIntStateOf(0)}
    LaunchedEffect(mode,topic,q,revision,trigger) {
        busy=true; error=""
        try { if(offset==0 && q.isNotBlank()) delay(300); val page=api.feed(mode,topic,q,offset); posts=(posts+page).distinctBy{it.str("slug")}; offset+=page.size; more=page.size==8 }
        catch(e: CancellationException){throw e}
        catch(e: Exception){error=e.message ?: "Falha ao carregar."}
        finally{busy=false}
    }
    val end by remember(state, posts.size) { derivedStateOf { val info=state.layoutInfo; info.totalItemsCount>0 && (info.visibleItemsInfo.lastOrNull()?.index ?: -1) >= posts.size-1 } }
    LaunchedEffect(end, busy, more, error, posts.size) { if(end && !busy && more && error.isBlank() && posts.isNotEmpty()) trigger++ }
    if(posts.isEmpty() && busy) Loading() else LazyColumn(state=state, contentPadding=PaddingValues(start=20.dp,end=20.dp,top=24.dp,bottom=40.dp), verticalArrangement=Arrangement.spacedBy(28.dp)) {
        items(posts,key={it.str("slug")}){ PostCard(it,open,api,session,login) }
        item {
            if(error.isNotBlank()) { Text(error); OutlinedButton(onClick={trigger++}){Text("Tentar novamente")} }
            else if(busy) CircularProgressIndicator()
            else if(posts.isEmpty()) Text("Nenhuma publicação encontrada.")
            else if(more) TextButton(onClick={trigger++}){Text("Carregar mais")}
        }
    }
}
@Composable
private fun RemoteList(revision: Int, load: suspend ()->List<JSONObject>, empty: String, api: Api, session: JSONObject?, login: ()->Unit, open: (String)->Unit){
    var rows by remember { mutableStateOf<List<JSONObject>?>(null) }
    var error by remember { mutableStateOf("") }
    var retry by remember { mutableIntStateOf(0) }
    LaunchedEffect(revision,retry){rows=null;error="";try{rows=load()}catch(e:CancellationException){throw e}catch(e:Exception){error=e.message?:"Falha ao carregar."}}
    val items=rows
    if(error.isNotBlank()) EmptyScreen(error,"Tentar novamente"){retry++} else if(items==null) Loading() else if(items.isEmpty()) EmptyScreen(empty) else LazyColumn(contentPadding=PaddingValues(20.dp),verticalArrangement=Arrangement.spacedBy(28.dp)){items(items,key={it.str("slug")}){PostCard(it,open,api,session,login)}}
}
@Composable
private fun CafeAsset(path:String, modifier:Modifier=Modifier, scale:ContentScale=ContentScale.Fit) {
    val context=LocalContext.current
    val loader=remember(context){ImageLoader.Builder(context).components{add(SvgDecoder.Factory())}.build()}
    AsyncImage(model="file:///android_asset/cafe/"+path,contentDescription=null,imageLoader=loader,modifier=modifier,contentScale=scale)
}
@Composable
private fun CafeCircle(modifier:Modifier,onClick:()->Unit,content:@Composable ()->Unit){
    val ink=MaterialTheme.colorScheme.onSurface
    val bg=MaterialTheme.colorScheme.surface
    Box(modifier.size(48.dp).shadow(3.dp,CircleShape).clip(CircleShape).background(Brush.linearGradient(listOf(bg,bg.copy(alpha=.82f),bg))).border(1.dp,ink.copy(alpha=.11f),CircleShape).clickable(onClick=onClick),contentAlignment=Alignment.Center){content()}
}
@Composable
private fun Author(p:JSONObject){
    val manual=p.str("author")=="manual"
    Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(6.dp)){
        CafeAsset(if(manual)"avatar-manual.webp" else "avatar-automatic.webp",Modifier.size(36.dp).clip(CircleShape),ContentScale.Crop)
        Text(if(manual)"@lovacademy" else "@cafecomia.cc",fontSize=16.sp,lineHeight=20.sp)
    }
}
@Composable
private fun PostCard(p: JSONObject, open: (String)->Unit, api:Api, session:JSONObject?, login:()->Unit) {
    val scope=rememberCoroutineScope()
    val context=LocalContext.current
    val id=p.str("id")
    var liked by remember(id){mutableStateOf(false)}
    var saved by remember(id){mutableStateOf(false)}
    var likes by remember(id){mutableIntStateOf(p.optInt("likes"))}
    var count by remember(id){mutableIntStateOf(0)}
    var preview by remember(id){mutableStateOf<JSONObject?>(null)}
    var busy by remember(id){mutableStateOf(false)}
    var message by remember(id){mutableStateOf("")}
    val logged=!session?.str("username").isNullOrBlank()
    val ink=MaterialTheme.colorScheme.onSurface
    LaunchedEffect(id,logged){
        if(id.isNotBlank()){
            if(logged) runCatching{api.action("reactions",json("id" to id)) as JSONObject}.onSuccess{liked=it.optBoolean("liked");saved=it.optBoolean("saved")}
            runCatching{api.action("comments",json("id" to id,"offset" to 0,"personal" to false)) as JSONObject}.onSuccess{count=it.optInt("count");preview=it.optJSONArray("items")?.optJSONObject(0)}
        }
    }
    fun toggle(kind:String){if(!logged){login();return};if(busy||id.isBlank())return;busy=true;scope.launch{try{val next=if(kind=="like")!liked else !saved;api.action("react",json("id" to id,"kind" to kind,"enabled" to next));if(kind=="like"){liked=next;likes=(likes+if(next)1 else -1).coerceAtLeast(0)}else saved=next}catch(e:Exception){message=e.message.orEmpty()}finally{busy=false}}}
    Column(Modifier.fillMaxWidth(),verticalArrangement=Arrangement.spacedBy(10.dp)){
        Author(p)
        Text(p.str("title"),Modifier.clickable{open(p.str("slug"))},fontSize=18.5.sp,lineHeight=23.31.sp,fontWeight=FontWeight.Medium,letterSpacing=0.sp)
        Text(p.str("summary"),Modifier.clickable{open(p.str("slug"))},fontSize=17.sp,lineHeight=27.2.sp,letterSpacing=(-.35).sp)
        val full=(p.optJSONArray("paragraphs")?.length()?:0)>1
        val video=p.str("youtube_id").isNotBlank()||p.str("video_url").isNotBlank()
        if(full||video) Text(if(video)"Ler e assistir" else "Ler mais",Modifier.clickable{open(p.str("slug"))},fontSize=15.sp,color=Color(0xFFFD2683))
        val image=absolute(p.str("image_url"))
        if(image.isNotBlank()&&full) AsyncImage(image,p.str("image_alt"),Modifier.fillMaxWidth().aspectRatio(597f/337f).clip(RoundedCornerShape(24.dp)).clickable{open(p.str("slug"))},contentScale=ContentScale.Crop)
        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically){
            Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(15.dp)){
                Row(Modifier.heightIn(min=44.dp).clickable{toggle("like")},verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(6.dp)){Icon(if(liked)Icons.Default.Favorite else Icons.Default.FavoriteBorder,"Curtir",Modifier.size(20.dp),tint=if(liked)Color(0xFFFD2683) else ink);if(likes>0)Text(likes.toString(),fontSize=14.sp)}
                Row(Modifier.heightIn(min=44.dp).clickable{open(p.str("slug"))},verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(6.dp)){Icon(Icons.Default.ChatBubbleOutline,"Comentários",Modifier.size(20.dp));if(count>0)Text(count.toString(),fontSize=14.sp)}
            }
            Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(15.dp)){
                IconButton(onClick={context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply{type="text/plain";putExtra(Intent.EXTRA_TEXT,"https://cafecomia.cc/noticia/"+p.str("slug"))},"Compartilhar"))}){Icon(Icons.Default.Share,"Compartilhar",Modifier.size(20.dp))}
                IconButton(onClick={toggle("save")}){Icon(if(saved)Icons.Default.Bookmark else Icons.Default.BookmarkBorder,"Salvar",Modifier.size(20.dp))}
            }
        }
        preview?.let{c->Column(Modifier.fillMaxWidth().clickable{open(p.str("slug"))},verticalArrangement=Arrangement.spacedBy(4.dp)){Text("@"+c.str("username"),fontSize=13.sp,fontWeight=FontWeight.Medium);Text(c.str("content"),fontSize=14.sp,maxLines=3,overflow=androidx.compose.ui.text.style.TextOverflow.Ellipsis)}}
        if(message.isNotBlank())Text(message,fontSize=12.sp)
        Spacer(Modifier.height(10.dp))
        HorizontalDivider(color=ink.copy(alpha=.18f))
    }
}
@Composable
private fun ArticleScreen(api: Api, slug: String, session: JSONObject?, revision: Int, login: ()->Unit, external:(String)->Unit, share:(String)->Unit) {
    var post by remember(slug){mutableStateOf<JSONObject?>(null)}
    var comments by remember(slug){mutableStateOf<List<JSONObject>>(emptyList())}
    var liked by remember(slug){mutableStateOf(false)}
    var saved by remember(slug){mutableStateOf(false)}
    var count by remember(slug){mutableIntStateOf(0)}
    var error by remember(slug){mutableStateOf("")}
    var commentError by remember(slug){mutableStateOf("")}
    var actionError by remember(slug){mutableStateOf("")}
    var retry by remember(slug){mutableIntStateOf(0)}
    var busy by remember(slug){mutableStateOf(false)}
    val scope=rememberCoroutineScope()
    val logged=!session?.str("username").isNullOrBlank()
    LaunchedEffect(slug,revision,retry,logged) {
        error="";commentError="";post=null
        try{ val p=api.article(slug) ?: error("Notícia não disponível."); post=p;count=p.optInt("likes")
            if(logged) try {val r=api.action("reactions",json("id" to p.str("id"))) as JSONObject;liked=r.optBoolean("liked");saved=r.optBoolean("saved")} catch(e:Exception){actionError=e.message.orEmpty()}
            try { val c=api.action("comments",json("id" to p.str("id"),"offset" to 0,"personal" to logged)) as JSONObject;comments=(c.optJSONArray("items")?:JSONArray()).objects() } catch(e:Exception){commentError=e.message.orEmpty()}
        }catch(e:CancellationException){throw e}catch(e:Exception){error=e.message?:"Falha ao carregar."}
    }
    val p=post
    if(error.isNotBlank()) EmptyScreen(error,"Tentar novamente"){retry++} else if(p==null) Loading() else LazyColumn(contentPadding=PaddingValues(20.dp),verticalArrangement=Arrangement.spacedBy(22.dp)){
        item{
            Column(verticalArrangement=Arrangement.spacedBy(22.dp)){
                Text(p.str("title"),fontSize=18.5.sp,lineHeight=23.31.sp,fontWeight=FontWeight.Medium)
                val img=absolute(p.str("image_url"));if(img.isNotBlank()&&(p.optJSONArray("paragraphs")?.length()?:0)>1) AsyncImage(img,p.str("image_alt"),Modifier.fillMaxWidth().aspectRatio(597f/337f).clip(RoundedCornerShape(24.dp)),contentScale=ContentScale.Crop)
                Author(p)
            }
            Row(verticalAlignment=Alignment.CenterVertically){
                IconButton(enabled=!busy,onClick={if(!logged) login() else {busy=true;scope.launch{try{api.action("react",json("id" to p.str("id"),"kind" to "like","enabled" to !liked));liked=!liked;count=(count+if(liked)1 else -1).coerceAtLeast(0)}catch(e:Exception){actionError=e.message.orEmpty()}finally{busy=false}}}}){Icon(if(liked)Icons.Default.Favorite else Icons.Default.FavoriteBorder,"Curtir")}
                Text(count.toString())
                IconButton(enabled=!busy,onClick={if(!logged) login() else {busy=true;scope.launch{try{api.action("react",json("id" to p.str("id"),"kind" to "save","enabled" to !saved));saved=!saved}catch(e:Exception){actionError=e.message.orEmpty()}finally{busy=false}}}}){Icon(if(saved)Icons.Default.Bookmark else Icons.Default.BookmarkBorder,"Salvar")}
                IconButton(onClick={share("https://cafecomia.cc/noticia/"+slug)}){Icon(Icons.Default.Share,"Compartilhar")}
            }
            if(actionError.isNotBlank()) Text(actionError,color=MaterialTheme.colorScheme.error)
        }
        items((p.optJSONArray("paragraphs")?:JSONArray()).let { a -> (0 until a.length()).map{a.optString(it)} }){paragraph->Text(paragraph,fontSize=17.sp,lineHeight=27.sp)}
        item{
            val video=p.str("youtube_id");if(video.matches(Regex("[A-Za-z0-9_-]{11}"))) TextButton(onClick={external("https://www.youtube.com/watch?v="+video)}){Text("Assistir no YouTube")}
            if(p.str("source_url").startsWith("https://")) TextButton(onClick={external(p.str("source_url"))}){Text("Fonte: "+p.str("source_name"))}
            HorizontalDivider();Text("Comentários",fontWeight=FontWeight.Bold,fontSize=21.sp)
            if(commentError.isNotBlank())Text(commentError)
            if(comments.isEmpty() && commentError.isBlank())Text("Nenhum comentário.")
        }
        items(comments){c->Column(verticalArrangement=Arrangement.spacedBy(5.dp)){
            Text("@"+c.str("username"),fontWeight=FontWeight.Bold);Text(c.str("content"))
            TextButton(onClick={if(!logged) login() else scope.launch{try{val r=api.action("comment-like",json("comment" to c.str("id"),"enabled" to !c.optBoolean("liked"))) as JSONObject;comments=comments.map{if(it.str("id")==c.str("id"))JSONObject(it.toString()).apply{put("likes",r.optInt("likes"));put("liked",r.optBoolean("liked"))}else it}}catch(e:Exception){actionError=e.message.orEmpty()}}}){Text((if(c.optBoolean("liked"))"♥ " else "♡ ")+c.optInt("likes"))}
            HorizontalDivider()
        }}
        item{Text("Publicação de comentários: a integração de segurança do Android ainda está pendente.",fontSize=13.sp)}
    }
}
