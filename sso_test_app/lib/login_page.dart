import 'dart:async';
import 'package:flutter/material.dart';
import 'package:sso_test_app/role_selection_page.dart';
import 'package:app_links/app_links.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  StreamSubscription? _sub;
  String? _accessToken;
  final _appLinks = AppLinks();

  @override
  void initState() {
    super.initState();
    _listenForDeepLinks();
  }

  void _listenForDeepLinks() {
    _sub = _appLinks.uriLinkStream.listen((Uri? uri) {
      if (uri != null && uri.scheme == 'com.yourapp') {
        final token = uri.queryParameters['access_token'];
        setState(() {
          _accessToken = token;
        });
        if (token != null) {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(
              builder: (context) => RoleSelectionPage(token: token),
            ),
          );
        }
      }
    });
  }

  void _launchSSOLogin() async {
    const loginUrl = 'http://localhost:3000/login'; // Ganti jika backend online
    if (await canLaunchUrl(Uri.parse(loginUrl))) {
      await launchUrl(Uri.parse(loginUrl), mode: LaunchMode.externalApplication);
    } else {
      throw 'Could not launch SSO login';
    }
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Login SSO")),
      body: Center(
        child: ElevatedButton(
          onPressed: _launchSSOLogin,
          child: const Text("Login with SSO"),
        ),
      ),
    );
  }
}
