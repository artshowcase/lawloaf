/* more shift situations, so a shift is never the same three in a row */
const step = (q, a, b, c) => [q, [a, b, c]];
SK.delivery.steps.push(
  step('A dog the size of a sofa guards the gate.', ['Toss a biscuit', 'L'], ['Climb the fence', 'S'], ['Phone them out', 'C']),
  step(
    'The customer ordered soup. The road is all potholes.',
    ['Slow and steady', 'I'],
    ['Hold it with your knees', 'S'],
    ['Pray', 'L'],
  ),
  step('Your bike chain gives up on a hill.', ['Fix it yourself', 'I'], ['Run the rest', 'H'], ['Flag a tricycle', 'C']),
  step('They claim they never got the fries.', ['Show the photo', 'I'], ['Smile and apologise', 'C'], ['Stare them down', 'P']),
  step('A lift with a handwritten sign: MAYBE BROKEN.', ['Take the stairs', 'H'], ['Risk it', 'L'], ['Ask the guard', 'C']),
  step('Someone answers the door in a full clown suit.', ['Act normal', 'S'], ['Compliment the nose', 'C'], ['Do not ask', 'I']),
);
SK.shop.steps.push(
  step(
    'A man wants to return half a birthday cake.',
    ['Cite the policy', 'I'],
    ['Offer a new slice', 'C'],
    ['Say absolutely not', 'P'],
  ),
  step('The card machine only says "no".', ['Restart it', 'I'], ['Count change by hand', 'S'], ['Hit it, gently', 'L']),
  step(
    'A child is building a tower of your canned goods.',
    ['Join in, carefully', 'C'],
    ['Catch the tower', 'S'],
    ['Find the parent', 'I'],
  ),
  step('A shoplifter with very squeaky pockets.', ['Ask politely', 'C'], ['Block the door', 'P'], ['Fake a price check', 'L']),
  step('Forty boxes arrive at closing.', ['Lift like a hero', 'H'], ['Make a system', 'I'], ['Recruit the guard', 'C']),
  step('A lady insists the discount is from 2009.', ['Find the old flyer', 'I'], ['Charm her', 'C'], ['Stand firm', 'P']),
);
SK.cafe.steps.push(
  step('An order with eleven changes to one latte.', ['Write it all down', 'I'], ['Wing it', 'L'], ['Repeat it slowly', 'C']),
  step('The milk has developed opinions.', ['Smell test', 'H'], ['Run for new milk', 'S'], ['Suggest black coffee', 'C']),
  step(
    'A couple is breaking up at table four.',
    ['Bring water silently', 'C'],
    ['Turn up the music', 'I'],
    ['Watch openly', 'L'],
  ),
  step('A wasp has claimed the pastry case.', ['Trap it in a cup', 'S'], ['Negotiate', 'L'], ['Swat like you mean it', 'P']),
  step('The queue hits the street.', ['Speed pour', 'S'], ['Batch the orders', 'I'], ['Sing to stall them', 'C']),
  step(
    'A critic is pretending not to be a critic.',
    ['Perfect foam', 'S'],
    ['Tell the bean story', 'C'],
    ['Serve the best muffin', 'L'],
  ),
);
