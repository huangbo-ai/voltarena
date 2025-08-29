const { createClient } = require('@supabase/supabase-js');

(async () => {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  const featured = [
    { game:'LoL', format:'5v5', stake: 25, stake_wei: '25000000', token_symbol:'USDT', status:'Open' },
    { game:'Valorant', format:'5v5', stake: 25, stake_wei: '25000000', token_symbol:'USDT', status:'Open' },
    { game:'FIFA', format:'1v1', stake: 10, stake_wei: '10000000', token_symbol:'USDC', status:'Open' },
    { game:'Free Fire', format:'2v2 Kill-Race', stake: 15, stake_wei: '15000000', token_symbol:'USDT', status:'Open' },
  ];

  const openRooms = [
    { game:'LoL', format:'5v5', stake:50, stake_wei: '50000000', token_symbol:'USDT', status:'Open' },
    { game:'Valorant', format:'5v5', stake:25, stake_wei: '25000000', token_symbol:'USDT', status:'Open' },
    { game:'FIFA', format:'1v1', stake:25, stake_wei: '25000000', token_symbol:'USDC', status:'Open' },
  ];

  const completed = [
    { game:'LoL', format:'5v5', stake: 20, stake_wei: '20000000', token_symbol:'USDT', status:'Completed' },
    { game:'Valorant', format:'5v5', stake: 30, stake_wei: '30000000', token_symbol:'USDC', status:'Completed' },
    { game:'FIFA', format:'1v1', stake: 15, stake_wei: '15000000', token_symbol:'USDC', status:'Completed' },
    { game:'Free Fire', format:'1v1 Kill-Race', stake: 8, stake_wei: '8000000', token_symbol:'USDT', status:'Completed' },
    { game:'LoL', format:'5v5', stake: 12, stake_wei: '12000000', token_symbol:'USDT', status:'Completed' },
  ];

  await supabase.from('rooms').insert([...openRooms, ...completed, ...featured]);
  console.log('Seeded rooms.');
})().catch(console.error);
