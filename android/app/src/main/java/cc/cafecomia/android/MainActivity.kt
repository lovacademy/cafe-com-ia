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
    var dark by remember { mutableStateOf(false) }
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
    fun go(name: String) { selected = null; tab = name; menu = false }
    fun login() { task { external(api.loginUrl()) } }
    LaunchedEffect(Unit) { try { session = api.action("session") as? JSONObject } catch (_: Exception) {} }
    LaunchedEffect(callback) {
        if (callback != null) {
            try { session = api.finishLogin(callback); tab = "Perfil"; selected = null; revision++ }
            catch(e: Exception) { snack.showSnackbar(e.message ?: "Não foi possível entrar.") }
            finally { clearCallback() }
        }
    }
    BackHandler(selected != null || tab != "Feed") { if (selected != null) selected = null else go("Feed") }
    MaterialTheme(colorScheme = if (dark) darkColorScheme(primary = androidx.compose.ui.graphics.Color.White) else lightColorScheme(primary = androidx.compose.ui.graphics.Color(0xFF151515), background = androidx.compose.ui.graphics.Color.White, surface = androidx.compose.ui.graphics.Color.White)) {
        Scaffold(snackbarHost = { SnackbarHost(snack) }, topBar = {
            Column {
                CenterAlignedTopAppBar(title = { Text(if (selected != null) "Café com IA" else if(tab == "Feed") "Café com IA" else tab, fontWeight = FontWeight.Black, letterSpacing = (-1).sp) },
                    navigationIcon = {
                        if(selected != null) IconButton(onClick = { selected = null }) { Icon(Icons.Default.ArrowBack, "Voltar") }
                        else Box {
                            IconButton(onClick = { menu = true }) { Icon(Icons.Default.Menu, "Menu") }
                            DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                                listOf("Feed", "Explorar", "Dose do Dia", "Para depois", "Perfil", "Sobre").forEach { name -> DropdownMenuItem(text = { Text(name) }, onClick = { go(name) }) }
                                DropdownMenuItem(text = { Text(if(dark) "Tema claro" else "Tema escuro") }, onClick = { dark = !dark; menu = false })
                            }
                        }
                    }, actions = {
                        IconButton(onClick = { selected = null; tab = "Feed"; searchOpen = !searchOpen }) { Icon(Icons.Default.Search, "Buscar") }
                        IconButton(onClick = { revision++ }) { Icon(Icons.Default.Refresh, "Atualizar") }
                    })
                if (selected == null && tab == "Feed") {
                    if(searchOpen) OutlinedTextField(search, { search = it.take(120) }, Modifier.fillMaxWidth().padding(horizontal=16.dp), placeholder = { Text("Buscar notícias") }, singleLine = true)
                    LazyRow(contentPadding = PaddingValues(horizontal=16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(modes.entries.toList()) { (key, label) -> FilterChip(selected = mode == key, onClick = { mode = key }, label = { Text(label) }) }
                    }
                }
                HorizontalDivider()
            }
        }, bottomBar = {
            NavigationBar {
                listOf("Feed" to Icons.Default.Home, "Explorar" to Icons.Default.Search, "Dose do Dia" to Icons.Default.Coffee, "Para depois" to Icons.Default.Bookmark, "Perfil" to Icons.Default.Person).forEach { (name, icon) ->
                    NavigationBarItem(selected = tab == name, onClick = { go(name) }, icon = { Icon(icon, name) }, label = { Text(if(name == "Dose do Dia") "Dose" else if(name == "Para depois") "Salvos" else name, fontSize=10.sp) })
                }
            }
        }) { pad ->
            Box(Modifier.fillMaxSize().padding(pad)) {
                val slug = selected
                when {
                    slug != null -> ArticleScreen(api, slug, session, revision, { go("Perfil") }, { external(it) }, { url -> context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type="text/plain"; putExtra(Intent.EXTRA_TEXT,url) }, "Compartilhar")) })
                    tab == "Feed" -> FeedScreen(api, mode, topic, search, revision, feedState) { selected = it }
                    tab == "Explorar" -> LazyColumn(Modifier.fillMaxSize(), contentPadding=PaddingValues(16.dp)) {
                        items(topics.entries.toList()) { (key,label) ->
                            ListItem(headlineContent={ Text(label, fontWeight=FontWeight.Bold) }, trailingContent={ Icon(Icons.Default.ChevronRight,"Abrir") }, modifier=Modifier.clickable { topic=key; mode="feed"; search=""; go("Feed") })
                            HorizontalDivider()
                        }
                    }
                    tab == "Dose do Dia" -> RemoteList(revision, { val ed=api.edition(); (ed?.optJSONArray("items") ?: JSONArray()).objects() }, "Nenhuma edição publicada hoje.") { selected=it }
                    tab == "Para depois" -> if(session?.str("username").isNullOrBlank()) EmptyScreen("Entre para acessar suas notícias salvas.", "Entrar") { go("Perfil") } else RemoteList(revision, { (api.action("saved") as JSONArray).objects() }, "Você ainda não salvou notícias.") { selected=it }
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
                    else -> Column(Modifier.padding(20.dp), verticalArrangement=Arrangement.spacedBy(12.dp)) {
                        Text("Café com IA", fontSize=30.sp, fontWeight=FontWeight.Black)
                        Text("Sua dose diária de inteligência artificial.")
                        TextButton(onClick={external("https://cafecomia.cc/sobre")}) { Text("Conheça o projeto") }
                        TextButton(onClick={external("https://cafecomia.cc/fale-conosco")}) { Text("Fale conosco no site") }
                    }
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
private fun FeedScreen(api: Api, mode: String, topic: String, q: String, revision: Int, state: LazyListState, open: (String)->Unit) {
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
    if(posts.isEmpty() && busy) Loading() else LazyColumn(state=state, contentPadding=PaddingValues(16.dp), verticalArrangement=Arrangement.spacedBy(16.dp)) {
        items(posts,key={it.str("slug")}){ PostCard(it,open) }
        item {
            if(error.isNotBlank()) { Text(error); OutlinedButton(onClick={trigger++}){Text("Tentar novamente")} }
            else if(busy) CircularProgressIndicator()
            else if(posts.isEmpty()) Text("Nenhuma publicação encontrada.")
            else if(more) TextButton(onClick={trigger++}){Text("Carregar mais")}
        }
    }
}
@Composable
private fun RemoteList(revision: Int, load: suspend ()->List<JSONObject>, empty: String, open: (String)->Unit){
    var rows by remember { mutableStateOf<List<JSONObject>?>(null) }
    var error by remember { mutableStateOf("") }
    var retry by remember { mutableIntStateOf(0) }
    LaunchedEffect(revision,retry){rows=null;error="";try{rows=load()}catch(e:CancellationException){throw e}catch(e:Exception){error=e.message?:"Falha ao carregar."}}
    val items=rows
    if(error.isNotBlank()) EmptyScreen(error,"Tentar novamente"){retry++} else if(items==null) Loading() else if(items.isEmpty()) EmptyScreen(empty) else LazyColumn(contentPadding=PaddingValues(16.dp),verticalArrangement=Arrangement.spacedBy(16.dp)){items(items,key={it.str("slug")}){PostCard(it,open)}}
}
@Composable
private fun PostCard(p: JSONObject, open: (String)->Unit) {
    Column(Modifier.fillMaxWidth().clickable { open(p.str("slug")) }, verticalArrangement=Arrangement.spacedBy(8.dp)) {
        Text(p.str("topic").uppercase(), fontSize=11.sp, fontWeight=FontWeight.Bold, color=MaterialTheme.colorScheme.onSurfaceVariant)
        val image=absolute(p.str("image_url"))
        if(image.isNotBlank()) AsyncImage(model=image,contentDescription=p.str("image_alt"),modifier=Modifier.fillMaxWidth().aspectRatio(16f/9f).clip(RoundedCornerShape(12.dp)),contentScale=ContentScale.Crop)
        Text(p.str("title"),fontSize=22.sp,lineHeight=27.sp,fontWeight=FontWeight.Bold)
        Text(p.str("summary"),fontSize=15.sp,lineHeight=22.sp)
        Row(horizontalArrangement=Arrangement.spacedBy(16.dp),verticalAlignment=Alignment.CenterVertically){Icon(Icons.Default.FavoriteBorder,"Curtidas",Modifier.size(18.dp));Text(p.optInt("likes").toString());Icon(Icons.Default.BookmarkBorder,"Salvos",Modifier.size(18.dp));Text(p.optInt("saves").toString())}
        HorizontalDivider()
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
    if(error.isNotBlank()) EmptyScreen(error,"Tentar novamente"){retry++} else if(p==null) Loading() else LazyColumn(contentPadding=PaddingValues(18.dp),verticalArrangement=Arrangement.spacedBy(12.dp)){
        item{
            Text(p.str("topic").uppercase(),fontWeight=FontWeight.Bold)
            Text(p.str("title"),fontSize=30.sp,lineHeight=36.sp,fontWeight=FontWeight.Black)
            Text(p.str("summary"),fontSize=18.sp,lineHeight=26.sp)
            val img=absolute(p.str("image_url"));if(img.isNotBlank()) AsyncImage(img,p.str("image_alt"),Modifier.fillMaxWidth().aspectRatio(16f/9f).clip(RoundedCornerShape(12.dp)),contentScale=ContentScale.Crop)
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
