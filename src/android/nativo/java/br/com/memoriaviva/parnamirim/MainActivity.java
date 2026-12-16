package br.com.memoriaviva.parnamirim;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.graphics.Insets;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import android.window.OnBackInvokedCallback;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;

import java.io.ByteArrayInputStream;
import java.util.Locale;

public final class MainActivity extends Activity {
    private WebView web;
    private void setNight(boolean night) {
        int color=night?Color.rgb(14,30,41):Color.rgb(248,249,245);
        Window window=getWindow();
        window.setStatusBarColor(color);
        window.setNavigationBarColor(color);
        window.getDecorView().setSystemUiVisibility(night?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        ((View) web.getParent()).setBackgroundColor(color);
        web.setBackgroundColor(color);
        getSharedPreferences("display",MODE_PRIVATE).edit().putBoolean("night",night).apply();
    }
    private void applyTextSize() {
        web.getSettings().setTextZoom(Math.max(85, Math.min(200, Math.round(getResources().getConfiguration().fontScale * 100))));
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Window window=getWindow();
        window.setStatusBarColor(Color.rgb(248,249,245));
        window.setNavigationBarColor(Color.rgb(248,249,245));
        window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        FrameLayout container=new FrameLayout(this);
        container.setBackgroundColor(Color.rgb(248,249,245));
        web=new WebView(this);
        if (Build.VERSION.SDK_INT>=35) {
            container.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    Insets safe=insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    view.setPadding(safe.left,safe.top,safe.right,safe.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
        }
        web.setBackgroundColor(Color.rgb(250,248,240));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setBlockNetworkLoads(true);
        applyTextSize();
        web.addJavascriptInterface(new Object(){
            @JavascriptInterface public void night(final boolean enabled) {
                runOnUiThread(new Runnable(){public void run(){setNight(enabled);}});
            }
            @JavascriptInterface public void haptic() {
                runOnUiThread(new Runnable() { public void run() { web.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK); } });
            }
        }, "Android");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri=request.getUrl();
                if ("file".equals(uri.getScheme()) && uri.toString().startsWith("file:///android_asset/")) return false;
                String host=uri.getHost();
                if ("https".equalsIgnoreCase(uri.getScheme()) && host!=null) {
                    host=host.toLowerCase(Locale.ROOT);
                    if (host.equals("youtube.com") || host.equals("www.youtube.com") || host.equals("youtu.be") ||
                        host.equals("comperve.ufrn.br") || host.equals("www.comperve.ufrn.br")) {
                        try { startActivity(new Intent(Intent.ACTION_VIEW,uri)); }
                        catch (android.content.ActivityNotFoundException | SecurityException unavailable) {
                            Toast.makeText(MainActivity.this,"Não foi possível abrir o link. Verifique o navegador do aparelho.",Toast.LENGTH_LONG).show();
                        }
                    }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!request.getUrl().toString().startsWith("file:///android_asset/"))
                    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
                return null;
            }
        });
        container.addView(web,new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(container);
        setNight(getSharedPreferences("display",MODE_PRIVATE).getBoolean("night",false));
        if (Build.VERSION.SDK_INT>=33) BackRegistration.register(this);
        if (state==null || web.restoreState(state)==null) web.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onConfigurationChanged(Configuration configuration) { super.onConfigurationChanged(configuration); applyTextSize(); }
    @Override protected void onSaveInstanceState(Bundle out) { web.saveState(out); super.onSaveInstanceState(out); }
    private void navigateBack() {
        web.evaluateJavascript("(typeof window.voltarAndroid==='function' && window.voltarAndroid())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String result) {
                if (!"true".equals(result)) finish();
            }
        });
    }
    @Override public void onBackPressed() { navigateBack(); }
    private static class BackRegistration {
        static void register(final MainActivity activity) {
            activity.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
                    @Override public void onBackInvoked() { activity.navigateBack(); }
                }
            );
        }
    }
}
