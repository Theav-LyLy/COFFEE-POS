<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(User::where('isDeleted', 0)->get(), 200);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|string|email|unique:users',
            'password' => 'required|string|min:6',
            'profile' => 'nullable|image|mimes:jpg,png,jpeg'
        ]);

        if ($request->hasFile('profile')) {
            $data['profile'] = $request->file('profile')->store('profiles', 'public');
        }

        $data['password'] = Hash::make($request->password);

        $user = User::create($data);

        return response()->json($user, 201);
    }

    public function show($id) {
        $user = User::find($id);

        if(!$user) {
            return response()->json($user, 200);
        }
    }

    public function update(Request $request, $id)
    {
        $data = $request->validate([
            'name' => 'sometimes|string',
            'email' => 'sometimes|string|email|unique:users,email,' . $id,
            'password' => 'sometimes|string|min:6',
            'profile' => 'nullable|image|mimes:jpg,png,jpeg',
            'isDelete' => 'sometimes|boolean'
        ]);

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 400);
        }

        if ($request->hasFile('profile')) {
            $data['profile'] = $request->file('profile')->store('profiles', 'public');
        }

        if ($request->password) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json($user, 200);
    }

    public function delete($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 400);
        }

        $user->update(['isDeleted' => 1]);

        return response()->json(['message' => 'User deleted successfully'], 200);
    }

    public function me()
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        // Optional: make profile a full URL
        if ($user->profile) {
            $user->profile = asset('storage/' . $user->profile);
        }

        return response()->json($user, 200);
    }
}
