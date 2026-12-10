<script lang="ts">
	import { enhance } from '$app/forms';
	import { USER_RANKS } from '#lib/roles.ts';

	let { data, form } = $props();
	let showPasswords = $state<Record<string, boolean>>({});

	const rankLabels: Record<(typeof USER_RANKS)[number], string> = {
		user: 'User',
		moderator: 'Moderator',
		admin: 'Admin'
	};
</script>

<h1>Admin: User Management</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}
{#if form?.message}
	<p>{form.message}</p>
{/if}

<div class="table-wrap">
	<table>
		<thead>
			<tr>
				<th>Username</th>
				{#if data.emailAuthEnabled}
					<th>Email</th>
				{/if}
				<th>Rank</th>
				<th>Reset Password</th>
				<th>Delete</th>
			</tr>
		</thead>
		<tbody>
			{#each data.users as account (account.id)}
				<tr>
					<td>
						{account.username || account.email}
						{#if account.id === data.currentUser.id}
							<span>(you)</span>
						{/if}
					</td>
					{#if data.emailAuthEnabled}
						<td>{account.email}</td>
					{/if}
					<td>
						{#if account.id === data.currentUser.id}
							<span>{rankLabels[account.role as (typeof USER_RANKS)[number]] ?? account.role}</span>
						{:else}
							<form method="POST" action="?/setRank" use:enhance class="inline-form">
								<input type="hidden" name="userId" value={account.id} />
								<select name="rank" value={account.role} aria-label="Rank">
									{#each USER_RANKS as rank (rank)}
										<option value={rank}>{rankLabels[rank]}</option>
									{/each}
								</select>
								<button type="submit">Update</button>
							</form>
						{/if}
					</td>
					<td>
						<form method="POST" action="?/resetPassword" use:enhance class="inline-form">
							<input type="hidden" name="userId" value={account.id} />
							<input
								type={showPasswords[account.id] ? 'text' : 'password'}
								name="newPassword"
								minlength="8"
								placeholder="New password"
								aria-label="New password"
								required
							/>
							<label class="checkbox-label">
								<input type="checkbox" bind:checked={showPasswords[account.id]} />
								Show
							</label>
							<button type="submit">Reset</button>
						</form>
					</td>
					<td>
						<form
							method="POST"
							action="?/deleteUser"
							use:enhance={({ cancel }) => {
								const label = account.username || account.email;
								const message =
									account.id === data.currentUser.id
										? `Are you sure you want to delete your own account (${label})? You will be signed out immediately and this cannot be undone.`
										: `Are you sure you want to permanently delete ${label}? This cannot be undone.`;
								if (!confirm(message)) {
									cancel();
								}
							}}
						>
							<input type="hidden" name="userId" value={account.id} />
							<button type="submit">Delete</button>
						</form>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
