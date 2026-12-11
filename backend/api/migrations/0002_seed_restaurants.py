from django.db import migrations


def seed_restaurants(apps, schema_editor):
    Restaurant = apps.get_model('api', 'Restaurant')
    if Restaurant.objects.exists():
        return
    Restaurant.objects.bulk_create([
        Restaurant(name='Napoli Pizza Bar', cuisine='Italian · Pizza · Pasta', rating='4.8', delivery_time='25–30 min', minimum_order='18.00', offer='30% OFF', category='Pizza', image='https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85'),
        Restaurant(name='Urban Burger Co.', cuisine='American · Burgers · Fries', rating='4.6', delivery_time='20–25 min', minimum_order='14.50', offer='Free delivery', category='Burgers', image='https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85'),
        Restaurant(name='Sakura House', cuisine='Japanese · Sushi · Ramen', rating='4.9', delivery_time='30–35 min', minimum_order='22.00', offer='20% OFF', category='Sushi', image='https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85'),
        Restaurant(name='Dum Pukht', cuisine='Indian · Biryani · Kebab', rating='4.7', delivery_time='25–35 min', minimum_order='16.50', offer='Buy 1 get 1', category='Biryani', image='https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85'),
    ])


class Migration(migrations.Migration):
    dependencies = [('api', '0001_initial')]
    operations = [migrations.RunPython(seed_restaurants, migrations.RunPython.noop)]
