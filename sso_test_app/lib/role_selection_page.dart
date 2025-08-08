import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class RoleSelectionPage extends StatelessWidget {
  final String token;
  const RoleSelectionPage({super.key, required this.token});

  void _submitRole(BuildContext context, String role) async {
    final response = await http.post(
      Uri.parse('http://localhost:3000/select-role'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'access_token': token, 'selected_role': role}),
    );

    if (response.statusCode == 200) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text('Role "$role" selected!'),
      ));
      // TODO: Navigate to home (based on role)
    } else {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
        content: Text('Failed to select role'),
      ));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Pilih Role")),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            ElevatedButton(
              onPressed: () => _submitRole(context, 'mahasiswa'),
              child: const Text("Saya Mahasiswa"),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: () => _submitRole(context, 'dosen'),
              child: const Text("Saya Dosen"),
            ),
          ],
        ),
      ),
    );
  }
}
